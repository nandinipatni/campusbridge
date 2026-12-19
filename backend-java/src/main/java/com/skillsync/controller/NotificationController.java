package com.skillsync.controller;

import com.skillsync.security.AppUser;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {
    private final JdbcTemplate jdbc;
    public NotificationController(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    @GetMapping("/")
    public List<Map<String,Object>> all(@AuthenticationPrincipal AppUser user) {
        return jdbc.queryForList("""
            SELECT notification_id,message,type,is_read,created_at
            FROM Notifications WHERE user_id=? ORDER BY created_at DESC LIMIT 20
            """, user.id());
    }

    @PatchMapping("/{notificationId}/read")
    public Map<String,String> markRead(@PathVariable long notificationId,
                                        @AuthenticationPrincipal AppUser user) {
        jdbc.update("UPDATE Notifications SET is_read=TRUE WHERE notification_id=? AND user_id=?",
                notificationId, user.id());
        return Map.of("message", "Marked as read");
    }

    @PatchMapping("/read-all")
    public Map<String,String> markAllRead(@AuthenticationPrincipal AppUser user) {
        jdbc.update("UPDATE Notifications SET is_read=TRUE WHERE user_id=?", user.id());
        return Map.of("message", "All notifications marked as read");
    }
}
