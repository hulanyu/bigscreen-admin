package com.bigscreen;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@MapperScan("com.bigscreen.mapper")
public class BigscreenApplication {
    public static void main(String[] args) {
        SpringApplication.run(BigscreenApplication.class, args);
    }
}
