package com.example.taskmanager.service;

import com.example.taskmanager.dto.CreateTaskRequest;
import com.example.taskmanager.dto.TaskFilter;
import com.example.taskmanager.dto.TaskResponse;
import com.example.taskmanager.dto.TaskStatisticsResponse;
import com.example.taskmanager.dto.UpdateTaskRequest;
import com.example.taskmanager.entity.Task;
import com.example.taskmanager.enums.TaskStatus;
import com.example.taskmanager.exception.TaskNotFoundException;
import com.example.taskmanager.exception.UserNotFoundException;
import com.example.taskmanager.mapper.TaskMapper;
import com.example.taskmanager.repository.AppUserRepository;
import com.example.taskmanager.repository.TaskRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.time.Clock;
import java.time.LocalDateTime;
import java.util.Locale;
import java.util.Optional;

@Service
@Transactional(readOnly = true)
public class TaskService {

    private final TaskRepository taskRepository;
    private final AppUserRepository appUserRepository;
    private final TaskMapper taskMapper;

    public TaskService(
        TaskRepository taskRepository,
        AppUserRepository appUserRepository,
        TaskMapper taskMapper
    ) {
        this.taskRepository = taskRepository;
        this.appUserRepository = appUserRepository;
        this.taskMapper = taskMapper;
    }

    public Page<TaskResponse> getTasks(Long ownerId, TaskFilter filter, Pageable pageable) {
        Specification<Task> specification = (root, query, criteriaBuilder) -> {
            var predicates = new ArrayList<Predicate>();
            predicates.add(criteriaBuilder.equal(root.get("user").get("id"), ownerId));

            if (filter.keyword() != null && !filter.keyword().isBlank()) {
                String keyword = "%" + filter.keyword().trim().toLowerCase(Locale.ROOT) + "%";
                predicates.add(criteriaBuilder.like(
                    criteriaBuilder.lower(root.<String>get("title")),
                    keyword
                ));
            }
            if (filter.status() != null) {
                predicates.add(criteriaBuilder.equal(root.get("status"), filter.status()));
            }
            if (filter.priority() != null) {
                predicates.add(criteriaBuilder.equal(root.get("priority"), filter.priority()));
            }

            return criteriaBuilder.and(predicates.toArray(Predicate[]::new));
        };

        return taskRepository.findAll(specification, pageable).map(taskMapper::toResponse);
    }

    public TaskResponse getTask(Long ownerId, Long taskId) {
        return findOwnedTask(ownerId, taskId)
            .map(taskMapper::toResponse)
            .orElseThrow(() -> new TaskNotFoundException(taskId));
    }

    public TaskStatisticsResponse getStatistics(Long ownerId) {
        var statistics = taskRepository.getStatisticsByUserId(
            ownerId,
            LocalDateTime.now(Clock.systemUTC()),
            TaskStatus.COMPLETED,
            TaskStatus.IN_PROGRESS,
            TaskStatus.TODO
        );
        return new TaskStatisticsResponse(
            statistics.getTotal(),
            statistics.getCompleted(),
            statistics.getInProgress(),
            statistics.getTodo(),
            statistics.getOverdue()
        );
    }

    @Transactional
    public TaskResponse createTask(Long ownerId, CreateTaskRequest request) {
        var owner = appUserRepository.findById(ownerId)
            .orElseThrow(() -> new UserNotFoundException(ownerId));
        var task = new Task(
            owner,
            request.title().trim(),
            request.description(),
            request.priority(),
            request.deadline()
        );

        return taskMapper.toResponse(taskRepository.save(task));
    }

    @Transactional
    public TaskResponse updateTask(Long ownerId, Long taskId, UpdateTaskRequest request) {
        var task = findOwnedTask(ownerId, taskId)
            .orElseThrow(() -> new TaskNotFoundException(taskId));
        task.update(
            request.title().trim(),
            request.description(),
            request.status(),
            request.priority(),
            request.deadline()
        );

        return taskMapper.toResponse(task);
    }

    @Transactional
    public void deleteTask(Long ownerId, Long taskId) {
        var task = findOwnedTask(ownerId, taskId)
            .orElseThrow(() -> new TaskNotFoundException(taskId));
        taskRepository.delete(task);
    }

    private Optional<Task> findOwnedTask(Long ownerId, Long taskId) {
        return taskRepository.findByIdAndUser_Id(taskId, ownerId);
    }
}
