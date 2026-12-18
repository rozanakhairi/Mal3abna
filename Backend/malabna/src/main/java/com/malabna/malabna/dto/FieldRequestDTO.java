
package com.malabna.malabna.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class FieldRequestDTO {

    private String name;

    private String location;

    private String description;

    private Double pricePerHour;

    private String imageUrl;

    private String sportType;

    private Long ownerId;
}
