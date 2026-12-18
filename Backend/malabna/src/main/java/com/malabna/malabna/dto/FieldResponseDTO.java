
package com.malabna.malabna.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class FieldResponseDTO {

    private Long id;

    private String name;

    private String location;

    private String description;

    private Double pricePerHour;

    private String imageUrl;

    private String sportType;

    private Boolean available;

    private Long ownerId;
}

