package com.example.camard.AI.exception;

/**
 * Exception thrown when attempting to register with an existing email
 */
public class DuplicateEmailException extends RuntimeException {

    public DuplicateEmailException(String email) {
        super(String.format("User with email '%s' already exists", email));
    }
}