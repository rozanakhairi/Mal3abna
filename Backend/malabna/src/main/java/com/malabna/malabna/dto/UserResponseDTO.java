
package com.malabna.malabna.dto;

import lombok.Getter;
import lombok.Setter;
//بعد م اتحقق من البيانات وكدا هيرجعها بس من غير الباسوورد
@Getter
@Setter
public class UserResponseDTO {

    private Long id;
    private String fullName;
    private String email;
    private String phone;
    private String role;
    private String status;
}
