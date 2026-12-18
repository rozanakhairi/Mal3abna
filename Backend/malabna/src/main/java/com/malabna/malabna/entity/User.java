package com.malabna.malabna.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import com.fasterxml.jackson.annotation.JsonProperty;

@Entity
@Table(name = "users")
@Getter
@Setter
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)   //generate id by default
    private Long id;

    @Column(name = "full_name")
    private String fullName;

    private String email;

    //معناه انه لما يعمل register يدخل بياناته تتخزن ولكن مترجعش فال response
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String password;

    private String phone;

    private String role;

    // User account status (ACTIVE, PENDING, SUSPENDED)
    private String status;
}
