    package com.skillsync.exception;

    import org.springframework.dao.DataAccessException;
    import org.springframework.http.HttpStatus;
    import org.springframework.http.ResponseEntity;
    import org.springframework.web.bind.MethodArgumentNotValidException;
    import org.springframework.web.bind.annotation.ExceptionHandler;
    import org.springframework.web.bind.annotation.RestControllerAdvice;
    import org.springframework.web.server.ResponseStatusException;

    import java.util.LinkedHashMap;
    import java.util.Map;

    @RestControllerAdvice
    public class ApiExceptionHandler {
        @ExceptionHandler(ResponseStatusException.class)
        public ResponseEntity<Map<String, Object>> handleStatus(ResponseStatusException ex) {
            return response(ex.getStatusCode().value(), ex.getReason());
        }

        @ExceptionHandler(MethodArgumentNotValidException.class)
        public ResponseEntity<Map<String, Object>> handleValidation(MethodArgumentNotValidException ex) {
            String message = ex.getBindingResult().getFieldErrors().stream()
                    .findFirst().map(e -> e.getField() + ": " + e.getDefaultMessage())
                    .orElse("Validation failed");
            return response(400, message);
        }

        @ExceptionHandler(DataAccessException.class)
        public ResponseEntity<Map<String, Object>> handleDatabase(DataAccessException ex) {
            ex.printStackTrace();
            return response(400, "Database operation failed. Check the backend console.");
        }

        @ExceptionHandler(Exception.class)
        public ResponseEntity<Map<String, Object>> handleOther(Exception ex) {
            return response(500, "Unexpected server error. Check the backend console for details.");
        }

        private ResponseEntity<Map<String, Object>> response(int status, String message) {
            Map<String, Object> body = new LinkedHashMap<>();
            body.put("detail", message == null ? "Request failed" : message);
            return ResponseEntity.status(status).body(body);
        }
    }
