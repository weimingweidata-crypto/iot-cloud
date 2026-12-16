package com.polardynamics.iot.application.dashboard;

import com.polardynamics.iot.application.vehicle.VehicleApplicationService;
import com.polardynamics.iot.domain.aftersales.AftersalesRepository;
import com.polardynamics.iot.domain.aftersales.ServiceTicket;
import com.polardynamics.iot.domain.alarm.AlarmStatus;
import com.polardynamics.iot.domain.alarm.VehicleAlarm;
import com.polardynamics.iot.domain.alarm.VehicleAlarmRepository;
import com.polardynamics.iot.domain.battery.BatteryAsset;
import com.polardynamics.iot.domain.battery.BatteryRepository;
import com.polardynamics.iot.domain.battery.BatteryStatus;
import com.polardynamics.iot.domain.iam.IamRepository.AuthPrincipal;
import com.polardynamics.iot.domain.ota.OtaCampaign;
import com.polardynamics.iot.domain.ota.OtaRepository;
import com.polardynamics.iot.domain.telemetry.ConnectionStatus;
import com.polardynamics.iot.domain.telemetry.MotionStatus;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class DashboardQueryService {
    private final VehicleApplicationService vehicleService;
    private final VehicleAlarmRepository alarmRepository;
    private final BatteryRepository batteryRepository;
    private final OtaRepository otaRepository;
    private final AftersalesRepository aftersalesRepository;

    public DashboardQueryService(VehicleApplicationService vehicleService,
                                 VehicleAlarmRepository alarmRepository,
                                 BatteryRepository batteryRepository,
                                 OtaRepository otaRepository,
                                 AftersalesRepository aftersalesRepository) {
        this.vehicleService = vehicleService;
        this.alarmRepository = alarmRepository;
        this.batteryRepository = batteryRepository;
        this.otaRepository = otaRepository;
        this.aftersalesRepository = aftersalesRepository;
    }

    public Map<String, Object> getDashboardSnapshot(AuthPrincipal admin) {
        List<VehicleApplicationService.VehicleListItem> vehicles = vehicleService.listForAdmin(admin, null, null, null);
        long totalVehicles = vehicles.size();
        long activeVehicles = vehicles.stream().filter(v -> !v.displayStatus().equals("INACTIVE") && !v.displayStatus().equals("SCRAPPED")).count();
        long onlineVehicles = vehicles.stream().filter(v -> v.connectionStatus() == ConnectionStatus.ONLINE).count();
        long ridingVehicles = vehicles.stream().filter(v -> v.motionStatus() == MotionStatus.RIDING).count();
        double onlineRate = totalVehicles == 0 ? 0.0 : Math.round((onlineVehicles * 1000.0) / totalVehicles) / 10.0;
        double totalMileageKm = Math.round(vehicles.stream().mapToDouble(VehicleApplicationService.VehicleListItem::totalMileageKm).sum() * 10.0) / 10.0;

        List<VehicleAlarm> alarms = alarmRepository.findAll(null);
        long pendingAlarms = alarms.stream().filter(a -> a.status() == AlarmStatus.WAIT).count();
        long doingAlarms = alarms.stream().filter(a -> a.status() == AlarmStatus.DOING).count();

        List<BatteryAsset> batteries = batteryRepository.findAllBatteries();
        double avgSoh = batteries.isEmpty() ? 0 : Math.round(batteries.stream().mapToDouble(BatteryAsset::sohPercent).average().orElse(0) * 10.0) / 10.0;
        long overheatBatteries = batteries.stream().filter(b -> b.status() == BatteryStatus.OVERHEAT_WARN).count();
        long retiringBatteries = batteries.stream().filter(b -> b.status() == BatteryStatus.RETIRING).count();
        int todaySwaps = batteryRepository.findAllCabinets().stream().mapToInt(c -> c.todaySwapCount()).sum();

        List<ServiceTicket> tickets = aftersalesRepository.findAllTickets();
        long openTickets = tickets.stream().filter(t -> t.status() != ServiceTicket.Status.CLOSED).count();

        List<OtaCampaign> activeOtas = otaRepository.findAllCampaigns().stream()
                .filter(c -> c.status() == OtaCampaign.Status.RUNNING).toList();

        // Model distribution
        Map<String, Long> modelCounts = vehicles.stream()
                .collect(Collectors.groupingBy(VehicleApplicationService.VehicleListItem::modelName, Collectors.counting()));
        List<Map<String, Object>> modelDistribution = modelCounts.entrySet().stream()
                .sorted((a, b) -> Long.compare(b.getValue(), a.getValue()))
                .map(e -> Map.<String, Object>of("model", e.getKey(), "count", e.getValue())).toList();

        // Battery SOC distribution buckets
        long soc81 = vehicles.stream().filter(v -> v.socPercent() >= 81).count();
        long soc61 = vehicles.stream().filter(v -> v.socPercent() >= 61 && v.socPercent() <= 80).count();
        long soc41 = vehicles.stream().filter(v -> v.socPercent() >= 41 && v.socPercent() <= 60).count();
        long soc21 = vehicles.stream().filter(v -> v.socPercent() >= 21 && v.socPercent() <= 40).count();
        long soc00 = vehicles.stream().filter(v -> v.socPercent() <= 20).count();
        List<Map<String, Object>> socBuckets = List.of(
                Map.of("label", "81% ~ 100%", "count", soc81),
                Map.of("label", "61% ~ 80%", "count", soc61),
                Map.of("label", "41% ~ 60%", "count", soc41),
                Map.of("label", "21% ~ 40%", "count", soc21),
                Map.of("label", "0% ~ 20%", "count", soc00)
        );

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("kpi", Map.of(
                "totalVehicles", totalVehicles,
                "activeVehicles", activeVehicles,
                "onlineVehicles", onlineVehicles,
                "ridingVehicles", ridingVehicles,
                "onlineRate", onlineRate,
                "totalMileageKm", totalMileageKm,
                "totalAlarms", alarms.size(),
                "pendingAlarms", pendingAlarms,
                "doingAlarms", doingAlarms,
                "todaySwaps", todaySwaps
        ));
        result.put("batterySummary", Map.of(
                "totalBatteries", batteries.size(),
                "avgSoh", avgSoh,
                "overheatBatteries", overheatBatteries,
                "retiringBatteries", retiringBatteries,
                "openTickets", openTickets
        ));
        result.put("recentAlarms", alarms.stream().limit(8).toList());
        result.put("activeOtaCampaigns", activeOtas);
        result.put("modelDistribution", modelDistribution);
        result.put("socDistribution", socBuckets);
        result.put("mapVehicles", vehicles);
        return result;
    }
}
