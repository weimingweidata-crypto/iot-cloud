package com.polardynamics.iot;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication(scanBasePackages = "com.polardynamics.iot")
@EnableScheduling
public class PolarIotCloudApplication {
    public static void main(String[] args) {
        SpringApplication.run(PolarIotCloudApplication.class, args);
    }
}
