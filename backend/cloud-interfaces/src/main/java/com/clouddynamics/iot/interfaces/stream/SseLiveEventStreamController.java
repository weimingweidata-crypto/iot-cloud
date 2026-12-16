package com.clouddynamics.iot.interfaces.stream;

import com.clouddynamics.iot.domain.iam.LiveEventStreamPort;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

@RestController
@RequestMapping("/api/v1/stream")
public class SseLiveEventStreamController implements LiveEventStreamPort {
    private final List<SseEmitter> adminEmitters = new CopyOnWriteArrayList<>();
    private final Map<String, List<SseEmitter>> riderEmitters = new ConcurrentHashMap<>();

    @GetMapping(value = "/admin/events", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter subscribeAdmin() {
        SseEmitter emitter = new SseEmitter(0L);
        adminEmitters.add(emitter);
        emitter.onCompletion(() -> adminEmitters.remove(emitter));
        emitter.onTimeout(() -> adminEmitters.remove(emitter));
        emitter.onError(e -> adminEmitters.remove(emitter));
        try {
            emitter.send(SseEmitter.event().name("CONNECTED").data(Map.of("status", "LIVE")));
        } catch (IOException ignored) {}
        return emitter;
    }

    @GetMapping(value = "/app/riders/{riderId}", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter subscribeRider(@PathVariable String riderId) {
        SseEmitter emitter = new SseEmitter(0L);
        riderEmitters.computeIfAbsent(riderId, k -> new CopyOnWriteArrayList<>()).add(emitter);
        Runnable cleanup = () -> riderEmitters.getOrDefault(riderId, List.of()).remove(emitter);
        emitter.onCompletion(cleanup);
        emitter.onTimeout(cleanup);
        emitter.onError(e -> cleanup.run());
        try {
            emitter.send(SseEmitter.event().name("CONNECTED").data(Map.of("riderId", riderId)));
        } catch (IOException ignored) {}
        return emitter;
    }

    @Override
    public void broadcastAdminEvent(String eventType, Map<String, Object> data) {
        for (SseEmitter emitter : adminEmitters) {
            try {
                emitter.send(SseEmitter.event().name(eventType).data(data));
            } catch (Exception ex) {
                adminEmitters.remove(emitter);
            }
        }
    }

    @Override
    public void notifyRider(String riderId, String eventType, Map<String, Object> data) {
        List<SseEmitter> list = riderEmitters.get(riderId);
        if (list == null) return;
        for (SseEmitter emitter : list) {
            try {
                emitter.send(SseEmitter.event().name(eventType).data(data));
            } catch (Exception ex) {
                list.remove(emitter);
            }
        }
    }
}
