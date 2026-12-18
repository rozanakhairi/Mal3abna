
package com.malabna.malabna.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import lombok.Getter;
import lombok.Setter;
//بيتحقق من البيانات قبل م يحفظها
@Getter
@Setter
public class RegisterRequestDTO {
    // لو اتكتب فاضي يدي المسج دي
    @NotBlank(message = "Full name is required")
    private String fullName;

    @NotBlank(message = "Email is required") //مينفعش تكون فاضية
    @Email(message = "Please enter a valid email") //يكتب شكل الايميل صح
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 8, message = "Password must be at least 8 characters")
    private String password;

    @NotBlank(message = "Phone is required")
    private String phone;

    // Only PLAYER and OWNER can register
    @NotBlank(message = "Role is required")
    @Pattern(regexp = "PLAYER|OWNER", //اللي يسجل دول بس
            message = "Role must be PLAYER or OWNER")
    private String role;
}
