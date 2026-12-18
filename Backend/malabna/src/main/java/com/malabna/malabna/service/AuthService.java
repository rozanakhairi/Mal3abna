package com.malabna.malabna.service;

import com.malabna.malabna.dto.LoginRequestDTO;
import com.malabna.malabna.dto.LoginResponseDTO;

public interface AuthService {

    LoginResponseDTO login(LoginRequestDTO request);

}

