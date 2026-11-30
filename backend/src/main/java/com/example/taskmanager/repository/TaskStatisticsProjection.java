package com.example.taskmanager.repository;

public interface TaskStatisticsProjection {

    Long getTotal();

    Long getCompleted();

    Long getInProgress();

    Long getTodo();

    Long getOverdue();
}
