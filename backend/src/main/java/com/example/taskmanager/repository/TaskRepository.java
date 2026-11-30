package com.example.taskmanager.repository;

import com.example.taskmanager.entity.Task;
import com.example.taskmanager.enums.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.Optional;

public interface TaskRepository extends JpaRepository<Task, Long>, JpaSpecificationExecutor<Task> {

    Optional<Task> findByIdAndUser_Id(Long id, Long userId);

    @Query("""
        SELECT COUNT(t) AS total,
            COALESCE(SUM(CASE WHEN t.status = :completed THEN 1 ELSE 0 END), 0) AS completed,
            COALESCE(SUM(CASE WHEN t.status = :inProgress THEN 1 ELSE 0 END), 0) AS inProgress,
            COALESCE(SUM(CASE WHEN t.status = :todo THEN 1 ELSE 0 END), 0) AS todo,
            COALESCE(SUM(CASE WHEN t.deadline IS NOT NULL
                AND t.deadline < :now
                AND t.status <> :completed THEN 1 ELSE 0 END), 0) AS overdue
        FROM Task t
        WHERE t.user.id = :userId
        """)
    TaskStatisticsProjection getStatisticsByUserId(
        @Param("userId") Long userId,
        @Param("now") LocalDateTime now,
        @Param("completed") TaskStatus completed,
        @Param("inProgress") TaskStatus inProgress,
        @Param("todo") TaskStatus todo
    );
}
