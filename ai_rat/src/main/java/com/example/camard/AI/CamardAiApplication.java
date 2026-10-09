package com.example.camard.AI;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication
@EnableJpaRepositories(basePackages = "com.example.camard.AI.repository")
public class CamardAiApplication {

	public static void main(String[] args) {
		SpringApplication.run(CamardAiApplication.class, args);
	}

}
