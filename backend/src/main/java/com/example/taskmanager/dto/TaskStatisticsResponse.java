package com.example.taskmanager.dto;

public record TaskStatisticsResponse(
    long total,
    long completed,
    long inProgress,
    long todo,
    long overdue
) {
}
