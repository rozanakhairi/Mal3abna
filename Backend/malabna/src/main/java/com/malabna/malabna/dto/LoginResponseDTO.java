package com.malabna.malabna.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class LoginResponseDTO {

    private String token;

    private Long id;

    private String fullName;

    private String email;

    private String role;
}