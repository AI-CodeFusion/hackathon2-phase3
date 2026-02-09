"""
Registry for MCP tools used by the AI agent.
"""
from typing import Dict, Callable, Any
from .tools.add_task_tool import add_task
from .tools.list_tasks_tool import list_tasks
from .tools.complete_task_tool import complete_task
from .tools.delete_task_tool import delete_task
from .tools.update_task_tool import update_task


class ToolRegistry:
    """
    Registry for MCP tools that the AI agent can use.
    """
    
    def __init__(self):
        self.tools: Dict[str, Callable[..., Any]] = {}
        self._register_default_tools()
    
    def _register_default_tools(self):
        """Register the default tools for task management."""
        self.register_tool("add_task", add_task)
        self.register_tool("list_tasks", list_tasks)
        self.register_tool("complete_task", complete_task)
        self.register_tool("delete_task", delete_task)
        self.register_tool("update_task", update_task)
    
    def register_tool(self, name: str, func: Callable[..., Any]):
        """Register a new tool with the given name."""
        self.tools[name] = func
    
    def get_tool(self, name: str) -> Callable[..., Any]:
        """Get a tool by name."""
        if name not in self.tools:
            raise ValueError(f"Tool '{name}' not found in registry")
        return self.tools[name]
    
    def get_available_tools(self) -> Dict[str, Callable[..., Any]]:
        """Get all available tools."""
        return self.tools.copy()


# Global instance of the tool registry
tool_registry = ToolRegistry()