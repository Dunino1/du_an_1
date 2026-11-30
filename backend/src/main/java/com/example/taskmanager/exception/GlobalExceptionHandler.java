package com.example.taskmanager.exception;

import com.example.taskmanager.dto.ApiError;
import com.example.taskmanager.dto.ApiResponse;
import jakarta.validation.ConstraintViolationException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.LinkedHashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(TaskNotFoundException.class)
    public ResponseEntity<ApiResponse<Void>> handleTaskNotFound(TaskNotFoundException exception) {
        return error(HttpStatus.NOT_FOUND, "TASK_NOT_FOUND", exception.getMessage(), Map.of());
    }

    @ExceptionHandler(UserNotFoundException.class)
    public ResponseEntity<ApiResponse<Void>> handleUserNotFound(UserNotFoundException exception) {
        return error(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", exception.getMessage(), Map.of());
    }

    @ExceptionHandler(EmailAlreadyRegisteredException.class)
    public ResponseEntity<ApiResponse<Void>> handleDuplicateEmail(
        EmailAlreadyRegisteredException exception
    ) {
        return error(HttpStatus.CONFLICT, "EMAIL_ALREADY_REGISTERED", exception.getMessage(), Map.of());
    }

    @ExceptionHandler(PasswordTooLongException.class)
    public ResponseEntity<ApiResponse<Void>> handleLongPassword(PasswordTooLongException exception) {
        return error(HttpStatus.BAD_REQUEST, "INVALID_PASSWORD", exception.getMessage(), Map.of());
    }

    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<ApiResponse<Void>> handleAuthenticationFailure(
        AuthenticationException exception
    ) {
        return error(
            HttpStatus.UNAUTHORIZED,
            "INVALID_CREDENTIALS",
            "Email or password is incorrect.",
            Map.of()
        );
    }

    @ExceptionHandler(AuthenticatedUserNotFoundException.class)
    public ResponseEntity<ApiResponse<Void>> handleAuthenticatedUserNotFound(
        AuthenticatedUserNotFoundException exception
    ) {
        return error(HttpStatus.UNAUTHORIZED, "ACCOUNT_NOT_FOUND", exception.getMessage(), Map.of());
    }

    @ExceptionHandler(UnauthenticatedRequestException.class)
    public ResponseEntity<ApiResponse<Void>> handleUnauthenticated(
        UnauthenticatedRequestException exception
    ) {
        return error(HttpStatus.UNAUTHORIZED, "UNAUTHENTICATED", exception.getMessage(), Map.of());
    }

    @ExceptionHandler(InvalidSortException.class)
    public ResponseEntity<ApiResponse<Void>> handleInvalidSort(InvalidSortException exception) {
        return error(
            HttpStatus.BAD_REQUEST,
            "INVALID_SORT",
            exception.getMessage(),
            Map.of("allowedFields", "createdAt, deadline", "allowedDirections", "asc, desc")
        );
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Void>> handleInvalidBody(MethodArgumentNotValidException exception) {
        Map<String, String> details = new LinkedHashMap<>();
        exception.getBindingResult().getFieldErrors().forEach(
            fieldError -> details.putIfAbsent(fieldError.getField(), fieldError.getDefaultMessage())
        );
        return error(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Request validation failed.", details);
    }

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ApiResponse<Void>> handleConstraintViolation(
        ConstraintViolationException exception
    ) {
        Map<String, String> details = new LinkedHashMap<>();
        exception.getConstraintViolations().forEach(
            violation -> details.putIfAbsent(
                violation.getPropertyPath().toString(),
                violation.getMessage()
            )
        );
        return error(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Request validation failed.", details);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ApiResponse<Void>> handleUnreadableRequest(
        HttpMessageNotReadableException exception
    ) {
        return error(
            HttpStatus.BAD_REQUEST,
            "INVALID_REQUEST",
            "Request body is malformed or contains an unsupported value.",
            Map.of()
        );
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ApiResponse<Void>> handleTypeMismatch(
        MethodArgumentTypeMismatchException exception
    ) {
        return error(
            HttpStatus.BAD_REQUEST,
            "INVALID_REQUEST_PARAMETER",
            "A request parameter has an unsupported value.",
            Map.of("parameter", exception.getName())
        );
    }

    private ResponseEntity<ApiResponse<Void>> error(
        HttpStatus status,
        String code,
        String message,
        Map<String, String> details
    ) {
        return ResponseEntity.status(status).body(
            ApiResponse.failure(new ApiError(code, message, details))
        );
    }
}
