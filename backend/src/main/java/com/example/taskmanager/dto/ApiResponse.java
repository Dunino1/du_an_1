package com.example.taskmanager.dto;

import org.springframework.data.domain.Page;

import java.util.List;

public record ApiResponse<T>(
    boolean success,
    T data,
    PageMetadata meta,
    ApiError error
) {

    public static <T> ApiResponse<T> success(T data) {
        return new ApiResponse<>(true, data, null, null);
    }

    public static <T> ApiResponse<List<T>> fromPage(Page<T> page) {
        PageMetadata metadata = new PageMetadata(
            page.getNumber(),
            page.getSize(),
            page.getTotalElements(),
            page.getTotalPages(),
            page.isLast()
        );
        return new ApiResponse<>(true, page.getContent(), metadata, null);
    }

    public static ApiResponse<Void> failure(ApiError error) {
        return new ApiResponse<>(false, null, null, error);
    }
}
