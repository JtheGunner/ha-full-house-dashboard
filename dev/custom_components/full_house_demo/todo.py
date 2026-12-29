"""Demo to-do lists: one of the user, one that only mirrors a service."""

from datetime import timedelta

from homeassistant.components.todo import TodoItem, TodoItemStatus, TodoListEntity, TodoListEntityFeature as F
from homeassistant.util import dt as dt_util

from .entity import DemoEntity, of


async def async_setup_entry(hass, _entry, add):
    add(of("todo", DemoTodoList, hass))


class DemoTodoList(DemoEntity, TodoListEntity):
    platform_domain = "todo"

    def __init__(self, *args):
        super().__init__(*args)
        today = dt_util.now().date()
        self._attr_todo_items = [
            TodoItem(
                uid=f"{self.key}_{number}",
                summary=summary,
                status=TodoItemStatus.NEEDS_ACTION,
                due=None if days is None else today + timedelta(days=days),
            )
            for number, (summary, days) in enumerate(self.demo["items"], 1)
        ]
        if self.demo.get("can_edit"):
            self._attr_supported_features = F.CREATE_TODO_ITEM | F.UPDATE_TODO_ITEM | F.DELETE_TODO_ITEM | F.SET_DUE_DATE_ON_ITEM

    def _set(self, items):
        self._attr_todo_items = items
        self.async_write_ha_state()

    async def async_create_todo_item(self, item):
        item.uid = f"{self.key}_{len(self.todo_items) + 1}_{item.summary}"
        self._set([*self.todo_items, item])

    async def async_update_todo_item(self, item):
        self._set([item if item.uid == old.uid else old for old in self.todo_items])

    async def async_delete_todo_items(self, uids):
        self._set([item for item in self.todo_items if item.uid not in uids])
