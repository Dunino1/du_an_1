package com.example.taskmanager.service;

import com.example.taskmanager.dto.CreateTaskRequest;
import com.example.taskmanager.dto.TaskFilter;
import com.example.taskmanager.dto.UpdateTaskRequest;
import com.example.taskmanager.entity.AppUser;
import com.example.taskmanager.enums.TaskPriority;
import com.example.taskmanager.enums.TaskStatus;
import com.example.taskmanager.exception.TaskNotFoundException;
import com.example.taskmanager.repository.AppUserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class TaskServiceTests {

    @Autowired
    private TaskService taskService;

    @Autowired
    private AppUserRepository appUserRepository;

    private Long aliceId;
    private Long bobId;

    @BeforeEach
    void setUp() {
        aliceId = appUserRepository.save(
            new AppUser("alice@example.com", "not-a-real-password-hash", "Alice")
        ).getId();
        bobId = appUserRepository.save(
            new AppUser("bob@example.com", "not-a-real-password-hash", "Bob")
        ).getId();
    }

    @Test
    void shouldFilterTasksByOwnerKeywordStatusAndPriority() {
        taskService.createTask(
            aliceId,
            new CreateTaskRequest("Prepare monthly report", null, TaskPriority.HIGH, null)
        );
        taskService.createTask(
            aliceId,
            new CreateTaskRequest("Buy groceries", null, TaskPriority.LOW, null)
        );
        taskService.createTask(
            bobId,
            new CreateTaskRequest("Prepare report", null, TaskPriority.HIGH, null)
        );

        var page = taskService.getTasks(
            aliceId,
            new TaskFilter("REPORT", TaskStatus.TODO, TaskPriority.HIGH),
            PageRequest.of(0, 10, Sort.by(Sort.Direction.DESC, "createdAt"))
        );

        assertThat(page.getTotalElements()).isEqualTo(1);
        assertThat(page.getContent()).singleElement()
            .extracting("title")
            .isEqualTo("Prepare monthly report");
    }

    @Test
    void shouldNotAllowAnotherUserToReadUpdateOrDeleteTask() {
        var task = taskService.createTask(
            aliceId,
            new CreateTaskRequest("Private task", null, TaskPriority.MEDIUM, null)
        );

        assertThatThrownBy(() -> taskService.getTask(bobId, task.id()))
            .isInstanceOf(TaskNotFoundException.class);
        assertThatThrownBy(() -> taskService.updateTask(
            bobId,
            task.id(),
            new UpdateTaskRequest("Changed", null, TaskStatus.COMPLETED, TaskPriority.HIGH, null)
        )).isInstanceOf(TaskNotFoundException.class);
        assertThatThrownBy(() -> taskService.deleteTask(bobId, task.id()))
            .isInstanceOf(TaskNotFoundException.class);

        assertThat(taskService.getTask(aliceId, task.id()).title()).isEqualTo("Private task");
    }

    @Test
    void shouldUpdateAndDeleteOwnedTask() {
        var task = taskService.createTask(
            aliceId,
            new CreateTaskRequest("Initial title", null, TaskPriority.LOW, null)
        );

        var updated = taskService.updateTask(
            aliceId,
            task.id(),
            new UpdateTaskRequest("Updated title", "Details", TaskStatus.IN_PROGRESS,
                TaskPriority.HIGH, null)
        );

        assertThat(updated.title()).isEqualTo("Updated title");
        assertThat(updated.status()).isEqualTo(TaskStatus.IN_PROGRESS);
        assertThat(updated.priority()).isEqualTo(TaskPriority.HIGH);

        taskService.deleteTask(aliceId, task.id());
        assertThatThrownBy(() -> taskService.getTask(aliceId, task.id()))
            .isInstanceOf(TaskNotFoundException.class);
    }

    @Test
    void shouldCalculateOwnerScopedStatusAndOverdueStatistics() {
        LocalDateTime yesterday = LocalDateTime.now(Clock.systemUTC()).minusDays(1);
        LocalDateTime tomorrow = LocalDateTime.now(Clock.systemUTC()).plusDays(1);

        taskService.createTask(
            aliceId,
            new CreateTaskRequest("Overdue todo", null, TaskPriority.MEDIUM, yesterday)
        );
        taskService.createTask(
            aliceId,
            new CreateTaskRequest("Future todo", null, TaskPriority.LOW, tomorrow)
        );

        var inProgress = taskService.createTask(
            aliceId,
            new CreateTaskRequest("Overdue in progress", null, TaskPriority.HIGH, yesterday)
        );
        taskService.updateTask(
            aliceId,
            inProgress.id(),
            new UpdateTaskRequest(
                inProgress.title(), null, TaskStatus.IN_PROGRESS, inProgress.priority(), yesterday
            )
        );

        var completed = taskService.createTask(
            aliceId,
            new CreateTaskRequest("Completed overdue", null, TaskPriority.HIGH, yesterday)
        );
        taskService.updateTask(
            aliceId,
            completed.id(),
            new UpdateTaskRequest(
                completed.title(), null, TaskStatus.COMPLETED, completed.priority(), yesterday
            )
        );

        taskService.createTask(
            bobId,
            new CreateTaskRequest("Other user's task", null, TaskPriority.MEDIUM, yesterday)
        );

        var statistics = taskService.getStatistics(aliceId);

        assertThat(statistics.total()).isEqualTo(4);
        assertThat(statistics.completed()).isEqualTo(1);
        assertThat(statistics.inProgress()).isEqualTo(1);
        assertThat(statistics.todo()).isEqualTo(2);
        assertThat(statistics.overdue()).isEqualTo(2);
    }
}
