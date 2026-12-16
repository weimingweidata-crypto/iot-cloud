package com.clouddynamics.iot;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication(scanBasePackages = "com.clouddynamics.iot")
@EnableScheduling
public class CloudIotCloudApplication {
    public static void main(String[] args) {
        SpringApplication.run(CloudIotCloudApplication.class, args);
    }
}
