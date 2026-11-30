package com.example.taskmanager.dto;

import com.example.taskmanager.enums.TaskPriority;
import com.example.taskmanager.enums.TaskStatus;

public record TaskFilter(String keyword, TaskStatus status, TaskPriority priority) {

    public static TaskFilter empty() {
        return new TaskFilter(null, null, null);
    }
}
