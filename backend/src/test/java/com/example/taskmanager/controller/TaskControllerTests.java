package com.example.taskmanager.controller;

import com.example.taskmanager.entity.AppUser;
import com.example.taskmanager.repository.AppUserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class TaskControllerTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private AppUserRepository appUserRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        appUserRepository.save(
            new AppUser("api@example.com", "not-a-real-password-hash", "API User")
        );
    }

    @Test
    @WithMockUser(username = "api@example.com")
    void shouldCreateTaskAndReturnCreatedResponse() throws Exception {
        mockMvc.perform(post("/api/tasks")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "title": "Build task API",
                      "description": "First endpoint",
                      "priority": "HIGH"
                    }
                    """))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.data.title").value("Build task API"))
            .andExpect(jsonPath("$.data.status").value("TODO"));

        mockMvc.perform(get("/api/tasks"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.data[0].title").value("Build task API"))
            .andExpect(jsonPath("$.meta.page").value(0))
            .andExpect(jsonPath("$.meta.totalElements").value(1));
    }

    @Test
    @WithMockUser(username = "api@example.com")
    void shouldReturnUnifiedValidationErrorForInvalidBody() throws Exception {
        mockMvc.perform(post("/api/tasks")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "title": " ",
                      "priority": "HIGH"
                    }
                    """))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.success").value(false))
            .andExpect(jsonPath("$.error.code").value("VALIDATION_ERROR"))
            .andExpect(jsonPath("$.error.details.title").exists());
    }

    @Test
    @WithMockUser(username = "api@example.com")
    void shouldRejectUnsupportedSortField() throws Exception {
        mockMvc.perform(get("/api/tasks").param("sortBy", "passwordHash"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.success").value(false))
            .andExpect(jsonPath("$.error.code").value("INVALID_SORT"));
    }

    @Test
    @WithMockUser(username = "api@example.com")
    void shouldRejectUnknownStatusParameter() throws Exception {
        mockMvc.perform(get("/api/tasks").param("status", "UNKNOWN"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error.code").value("INVALID_REQUEST_PARAMETER"));
    }

    @Test
    @WithMockUser(username = "api@example.com")
    void shouldRejectPageSizeAboveMaximum() throws Exception {
        mockMvc.perform(get("/api/tasks").param("size", "101"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error.code").value("VALIDATION_ERROR"));
    }

    @Test
    @WithMockUser(username = "api@example.com")
    void shouldHideAnotherUsersTaskFromReadUpdateAndDeleteEndpoints() throws Exception {
        appUserRepository.save(
            new AppUser("other@example.com", "not-a-real-password-hash", "Other User")
        );

        String createResponse = mockMvc.perform(post("/api/tasks")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "title": "Private task",
                      "priority": "HIGH"
                    }
                    """))
            .andExpect(status().isCreated())
            .andReturn()
            .getResponse()
            .getContentAsString();
        long taskId = objectMapper.readTree(createResponse).path("data").path("id").asLong();

        mockMvc.perform(get("/api/tasks/{id}", taskId).with(user("other@example.com")))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.error.code").value("TASK_NOT_FOUND"));

        mockMvc.perform(put("/api/tasks/{id}", taskId)
                .with(user("other@example.com"))
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "title": "Hijacked task",
                      "status": "COMPLETED",
                      "priority": "LOW"
                    }
                    """))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.error.code").value("TASK_NOT_FOUND"));

        mockMvc.perform(delete("/api/tasks/{id}", taskId)
                .with(user("other@example.com"))
                .with(csrf()))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.error.code").value("TASK_NOT_FOUND"));

        mockMvc.perform(get("/api/tasks/{id}", taskId))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.title").value("Private task"));
    }

    @Test
    @WithMockUser(username = "api@example.com")
    void shouldReturnDashboardStatisticsForAuthenticatedUser() throws Exception {
        mockMvc.perform(get("/api/tasks/statistics"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.data.total").value(0))
            .andExpect(jsonPath("$.data.completed").value(0))
            .andExpect(jsonPath("$.data.inProgress").value(0))
            .andExpect(jsonPath("$.data.todo").value(0))
            .andExpect(jsonPath("$.data.overdue").value(0));
    }

    @Test
    void shouldExposeOpenApiDocumentWithoutAuthentication() throws Exception {
        mockMvc.perform(get("/v3/api-docs"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.info.title").value("Task Manager API"))
            .andExpect(jsonPath("$.components.securitySchemes.bearerAuth.scheme").value("bearer"))
            .andExpect(jsonPath("$.paths['/api/tasks/statistics']").exists());
    }
}
