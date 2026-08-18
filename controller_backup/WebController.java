package com.example.camard.AI.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Web Controller for serving HTML pages
 */
@Controller
public class WebController {

    /**
     * Home page
     */
    @GetMapping("/")
    public String index() {
        return "index";
    }

    /**
     * Login page
     */
    @GetMapping("/login")
    public String login() {
        return "login";
    }

    /**
     * Register page
     */
    @GetMapping("/register")
    public String register() {
        return "register";
    }

    /**
     * Dashboard page
     */
    @GetMapping("/dashboard")
    public String dashboard() {
        return "dashboard";
    }

    /**
     * Cameras page
     */
    @GetMapping("/cameras")
    public String cameras() {
        return "cameras";
    }

    /**
     * Users page
     */
    @GetMapping("/users")
    public String users() {
        return "users";
    }

    /**
     * Locations page
     */
    @GetMapping("/locations")
    public String locations() {
        return "locations";
    }

    /**
     * Incidents page
     */
    @GetMapping("/incidents")
    public String incidents() {
        return "incidents";
    }

    /**
     * Reports page
     */
    @GetMapping("/reports")
    public String reports() {
        return "reports";
    }

    /**
     * Analytics page
     */
    @GetMapping("/analytics")
    public String analytics() {
        return "analytics";
    }
}