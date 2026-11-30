package com.example.taskmanager.dto;

import com.example.taskmanager.enums.TaskPriority;
import com.example.taskmanager.enums.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public record UpdateTaskRequest(
    @NotBlank @Size(max = 150) String title,
    @Size(max = 5000) String description,
    @NotNull TaskStatus status,
    @NotNull TaskPriority priority,
    LocalDateTime deadline
) {
}
