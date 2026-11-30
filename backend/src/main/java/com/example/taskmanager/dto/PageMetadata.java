package com.example.taskmanager.dto;

public record PageMetadata(
    int page,
    int size,
    long totalElements,
    int totalPages,
    boolean last
) {
}
