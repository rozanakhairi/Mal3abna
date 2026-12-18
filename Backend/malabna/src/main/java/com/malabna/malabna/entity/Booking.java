
package com.malabna.malabna.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "bookings")
@Getter
@Setter
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // The player who made the booking
    @ManyToOne //اللاعب يقدر يحجز كذا ملعب
    @JoinColumn(name = "player_id")
    private User player;

    // The booked field
    @ManyToOne
    @JoinColumn(name = "field_id")
    private Field field;

    private LocalDate bookingDate; //يخزن التاريخ بس من غير الساعة

    private LocalTime startTime; //يخزن الوقت بس

    private LocalTime endTime;

    private String status = "PENDING";
}

