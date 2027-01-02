"""Runs check_calls.py for many integrations and sums up the results.

python run_call_checks.py --core <source of Home Assistant> --python <python of its venv>
    --report <report of measure.sh> --devices <devices.json> --output <folder>
    [--jobs 4] [--timeout 600] [--again] [--summary] [integration ...]

Needs uv, and a venv with the test requirements of Home Assistant. COVERAGE_EVERY_POPUP=1 makes
measure.sh open every popup, also of entities without a place, and try the ends of each scale.

Each integration has its own <folder>/<integration>.jsonl and .log. What is done is not run again,
unless the calls changed or --again is given. Without integrations, all with calls run, those with
the most calls first. --summary only sums up.

With --collect <domains>, the runs write the entities of these domains that any test sets up to
<folder>/collected.json, to be measured like devices.json. --every-test checks their calls.
"""

import argparse
import hashlib
import json
import os
import subprocess
import sys
import threading
import time
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from check_calls import key_of, read_calls  # noqa: E402

# What the test helpers of Home Assistant import, whatever the integration is.
BASE = "recorder http mqtt conversation frontend stream tts cloud bluetooth zeroconf ssdp dhcp usb"
BEST = {"ok": 3, "invalid": 2, "not_reached": 1, "not_testable": 0}
installing = threading.Lock()


def requirements_of(core, integration):
    todo, seen, result = [integration, *BASE.split()], set(), set()
    while todo:
        name = todo.pop()
        manifest = core / "homeassistant/components" / name / "manifest.json"
        if name in seen or not manifest.exists():
            continue
        seen.add(name)
        told = json.loads(manifest.read_text())
        result |= set(told.get("requirements", []))
        todo += told.get("dependencies", []) + told.get("after_dependencies", [])
    return sorted(result)


def install(options, integration):
    """One install at a time, also next to other runs in the same environment."""
    lock = options.python.parent.parent / ".install-lock"
    with installing:
        while True:
            try:
                lock.mkdir()
                break
            except FileExistsError:
                time.sleep(1)
        try:
            constraints = options.core / "homeassistant/package_constraints.txt"
            command = ["uv", "pip", "install", "-q", "--python", options.python, "-c", constraints]
            return subprocess.run(
                [*map(str, command), "-r", "/dev/stdin"],
                input="\n".join(requirements_of(options.core, integration)),
                capture_output=True,
                text=True,
                timeout=600,
            )
        finally:
            lock.rmdir()


def run(options, integration, calls):
    lines = options.output / f"{integration}.jsonl"
    log = options.output / f"{integration}.log"
    done = options.output / f"{integration}.done"
    digest = hashlib.sha256(json.dumps(calls, sort_keys=True).encode()).hexdigest()
    if not options.again and done.exists() and json.loads(done.read_text())["calls"] == digest:
        return
    lines.unlink(missing_ok=True)
    lines.touch()
    done.unlink(missing_ok=True)
    if not (options.core / "tests/components" / integration).is_dir():
        end = "no tests"
    elif (installed := install(options, integration)).returncode:
        log.write_text(installed.stderr)
        end = "requirements not installable"
    else:
        tests = [options.core / "tests/components" / integration]
        if options.every_test:
            # The entities were collected from these files.
            domains = sorted({call["entity"].split(".")[0] for call in calls})
            tests = [file for d in domains if (file := tests[0] / f"test_{d}.py").exists()]
        command = [options.python, "-m", "pytest", *tests]
        command += ["-q", "-p", "no:sugar", "-p", "check_calls", "-W", "ignore", "--tb=short"]
        command += ["--timeout=120", "--continue-on-collection-errors"]
        command += ["--calls", options.report, "--calls-devices", options.devices]
        command += ["--calls-output", lines, "--calls-integration", integration]
        command += ["--calls-every-test"] if options.every_test else []
        environment = {**os.environ, "PYTHONPATH": str(HERE)}
        for extra in ([], ["--calls-eager"]):
            with log.open("a" if extra else "w") as file:
                try:
                    code = subprocess.run(
                        [str(part) for part in command + extra],
                        cwd=options.core,
                        env=environment,
                        stdout=file,
                        stderr=subprocess.STDOUT,
                        timeout=options.timeout,
                    ).returncode
                    codes = {0: "ran", 1: "ran", 5: "no tests with snapshots"}
                    end = codes.get(code, f"exit {code}")
                except subprocess.TimeoutExpired:
                    end = "timeout"
            if all(
                line["result"] == "ok" and line["match"] == "exact"
                for line in best(options, integration, calls)[0]
            ):
                break
    done.write_text(json.dumps({"calls": digest, "end": end}))
    print(
        f"{integration}: {end}, {dict(Counter(best(options, integration, calls)[1]))}", flush=True
    )


def collect(options, integration):
    """The entities of the chosen domains in the tests of one integration, of any test."""
    target = options.output / f"{integration}.collected.json"
    tests = options.core / "tests/components" / integration
    domains = options.collect.split(",")
    files = [tests / f"test_{domain}.py" for domain in domains]
    files = [file for file in files if file.exists()]
    if not files or (target.exists() and not options.again):
        return
    if install(options, integration).returncode:
        print(f"{integration}: requirements not installable", flush=True)
        return
    command = [options.python, "-m", "pytest", *files, "-q", "-p", "no:sugar", "-p", "check_calls"]
    command += ["-W", "ignore", "--tb=short", "--timeout=60", "--calls-collect", options.collect]
    command += ["--calls-output", target, "--calls-integration", integration]
    with (options.output / f"{integration}.log").open("w") as file:
        try:
            subprocess.run(
                [str(part) for part in command],
                cwd=options.core,
                env={**os.environ, "PYTHONPATH": str(HERE)},
                stdout=file,
                stderr=subprocess.STDOUT,
                timeout=options.timeout,
            )
        except subprocess.TimeoutExpired:
            print(f"{integration}: timeout", flush=True)


def best(options, integration, calls):
    """The telling result of each call: of an entity as recorded before one in another state."""
    results = {}
    path = options.output / f"{integration}.jsonl"
    for text in path.read_text().splitlines() if path.exists() else []:
        line = json.loads(text)
        rank = (line.get("match") == "exact", BEST[line["result"]])
        known = results.get(key_of(line))
        if known is None or rank > known[0]:
            results[key_of(line)] = (rank, line)
    done = options.output / f"{integration}.done"
    end = json.loads(done.read_text())["end"] if done.exists() else "not run"
    lines = []
    for call in calls:
        none = {"result": "not_testable", "reason": end}
        found = results.get(key_of(call), (None, none))[1]
        lines.append({**call, "recorded": None, **found})
    return lines, [line["result"] for line in lines]


def summary(options, calls):
    domains, reasons, similar, device_errors = defaultdict(Counter), Counter(), Counter(), Counter()
    # Right calls that the integration refused in this state, or with this code.
    in_entity = Counter()
    wrong = []
    lines = [line for name, own in calls.items() for line in best(options, name, own)[0]]
    for line in lines:
        domain = line["entity"].split(".")[0]
        domains[domain][line["result"]] += 1
        if line["result"] == "ok":
            similar[domain] += line["match"] == "similar"
            device_errors[domain] += "device_error" in line
        elif line["result"] == "not_testable":
            reasons[line["reason"]] += 1
        else:
            wrong.append(line)
            in_entity[domain] += line["result"] == "invalid" and "method" in line
    names = ["ok", "invalid", "not_reached", "not_testable"]
    extra = ["in the entity", "other state", "device error"]
    print(f"{'domain':22}" + "".join(f"{n:>14}" for n in [*names, *extra]))
    for domain, counts in sorted(domains.items(), key=lambda item: -item[1].total()):
        row = [counts[name] for name in names] + [
            c[domain] for c in (in_entity, similar, device_errors)
        ]
        print(f"{domain:22}" + "".join(f"{count:14}" for count in row))
    sums = [sum(counts[name] for counts in domains.values()) for name in names]
    sums += [c.total() for c in (in_entity, similar, device_errors)]
    print(f"{'all':22}" + "".join(f"{count:14}" for count in sums))
    print("\nnot testable:", dict(reasons))
    groups = Counter(
        (line["integration"], line["service"], line["match"], line["reason"][:160])
        for line in wrong
    )
    for group, count in groups.most_common():
        print(f"{count:4} ", *group, sep=" | ")
    (options.output / "results.json").write_text(json.dumps(lines, indent=1))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ("core", "python", "report", "devices", "output"):
        # The python of a venv is a link that must stay one.
        is_needed = name not in ("report", "devices")
        parser.add_argument(f"--{name}", type=lambda t: Path(t).absolute(), required=is_needed)
    parser.add_argument("--jobs", type=int, default=4)
    parser.add_argument("--timeout", type=int, default=600)
    parser.add_argument("--again", action="store_true")
    parser.add_argument("--collect", metavar="DOMAINS")
    parser.add_argument("--every-test", action="store_true")
    parser.add_argument("--summary", action="store_true")
    parser.add_argument("integrations", nargs="*")
    options = parser.parse_args()
    options.output.mkdir(parents=True, exist_ok=True)
    if options.collect:
        names = options.integrations or sorted(
            folder.name for folder in (options.core / "tests/components").iterdir()
        )
        with ThreadPoolExecutor(options.jobs) as pool:
            list(pool.map(lambda name: collect(options, name), names))
        found = [json.loads(p.read_text()) for p in options.output.glob("*.collected.json")]
        devices = [device for own in found for device in own]
        (options.output / "collected.json").write_text(json.dumps(devices))
        print(Counter(d["entities"][0]["id"].split(".")[0] for d in devices))
        return
    if not options.report or not options.devices:
        parser.error("--report and --devices are needed to check calls")
    integrations = {d["integration"] for d in json.loads(options.devices.read_text())}
    if options.integrations:
        integrations &= set(options.integrations)
    calls = {n: read_calls(options.report, options.devices, n) for n in integrations}
    calls = {n: own for n, own in sorted(calls.items(), key=lambda item: -len(item[1])) if own}
    if not options.summary:
        with ThreadPoolExecutor(options.jobs) as pool:
            for job in [pool.submit(run, options, name, own) for name, own in calls.items()]:
                job.result()
    summary(options, calls)


if __name__ == "__main__":
    main()
