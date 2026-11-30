package com.example.taskmanager.controller;

import com.example.taskmanager.dto.ApiResponse;
import com.example.taskmanager.dto.CreateTaskRequest;
import com.example.taskmanager.dto.TaskFilter;
import com.example.taskmanager.dto.TaskResponse;
import com.example.taskmanager.dto.TaskStatisticsResponse;
import com.example.taskmanager.dto.UpdateTaskRequest;
import com.example.taskmanager.enums.TaskPriority;
import com.example.taskmanager.enums.TaskStatus;
import com.example.taskmanager.exception.InvalidSortException;
import com.example.taskmanager.security.CurrentUserProvider;
import com.example.taskmanager.service.TaskService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.util.List;
import java.util.Locale;
import java.util.Set;

@RestController
@RequestMapping("/api/tasks")
@Validated
@Tag(name = "Tasks", description = "Create, search, update, and track personal tasks.")
@SecurityRequirement(name = "bearerAuth")
public class TaskController {

    private static final Set<String> SORTABLE_FIELDS = Set.of("createdAt", "deadline");

    private final TaskService taskService;
    private final CurrentUserProvider currentUserProvider;

    public TaskController(TaskService taskService, CurrentUserProvider currentUserProvider) {
        this.taskService = taskService;
        this.currentUserProvider = currentUserProvider;
    }

    @GetMapping
    @Operation(summary = "List tasks with search, filters, pagination, and sorting.")
    public ResponseEntity<ApiResponse<List<TaskResponse>>> getTasks(
        @RequestParam(defaultValue = "0") @Min(0) int page,
        @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size,
        @RequestParam(required = false) String keyword,
        @RequestParam(required = false) TaskStatus status,
        @RequestParam(required = false) TaskPriority priority,
        @RequestParam(defaultValue = "createdAt") String sortBy,
        @RequestParam(defaultValue = "desc") String direction
    ) {
        Sort sort = createSort(sortBy, direction);
        Page<TaskResponse> tasks = taskService.getTasks(
            currentUserProvider.requireUserId(),
            new TaskFilter(keyword, status, priority),
            PageRequest.of(page, size, sort)
        );
        return ResponseEntity.ok(ApiResponse.fromPage(tasks));
    }

    @GetMapping("/statistics")
    @Operation(summary = "Get dashboard statistics for the authenticated user.")
    public ResponseEntity<ApiResponse<TaskStatisticsResponse>> getStatistics() {
        return ResponseEntity.ok(ApiResponse.success(
            taskService.getStatistics(currentUserProvider.requireUserId())
        ));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get one task owned by the authenticated user.")
    public ResponseEntity<ApiResponse<TaskResponse>> getTask(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(
            taskService.getTask(currentUserProvider.requireUserId(), id)
        ));
    }

    @PostMapping
    @Operation(summary = "Create a task for the authenticated user.")
    public ResponseEntity<ApiResponse<TaskResponse>> createTask(
        @Valid @RequestBody CreateTaskRequest request
    ) {
        TaskResponse created = taskService.createTask(currentUserProvider.requireUserId(), request);
        var location = ServletUriComponentsBuilder.fromCurrentRequest()
            .path("/{id}")
            .buildAndExpand(created.id())
            .toUri();
        return ResponseEntity.created(location).body(ApiResponse.success(created));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update one task owned by the authenticated user.")
    public ResponseEntity<ApiResponse<TaskResponse>> updateTask(
        @PathVariable Long id,
        @Valid @RequestBody UpdateTaskRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.success(
            taskService.updateTask(currentUserProvider.requireUserId(), id, request)
        ));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete one task owned by the authenticated user.")
    public ResponseEntity<ApiResponse<Void>> deleteTask(@PathVariable Long id) {
        taskService.deleteTask(currentUserProvider.requireUserId(), id);
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    private Sort createSort(String field, String direction) {
        String normalizedDirection = direction.toLowerCase(Locale.ROOT);
        if (!SORTABLE_FIELDS.contains(field)
            || (!normalizedDirection.equals("asc") && !normalizedDirection.equals("desc"))) {
            throw new InvalidSortException();
        }

        Sort.Direction sortDirection = Sort.Direction.fromString(normalizedDirection);
        return Sort.by(sortDirection, field).and(Sort.by(sortDirection, "id"));
    }
}
