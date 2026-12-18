
package com.malabna.malabna.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "fields")
@Getter
@Setter
public class Field {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    private String location;

    private String description;

    private Double pricePerHour;

    private String imageUrl;

    private String sportType;

    private Boolean available = true;

    //اليوزر ممكن يبقى عنده اكتر من ملعب
    @ManyToOne
    @JoinColumn(name = "owner_id")
    // المتغير يوزر لان الاowner خلاص بقا هياخد كل الخصائص بتاعة ال user
    private User owner;
}
