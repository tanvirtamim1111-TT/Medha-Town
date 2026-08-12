package com.example.data.local.entities

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "courses")
data class CourseEntity(
    @PrimaryKey(autoGenerate = true) val id: Int = 0,
    val title: String,
    val chapter: String,
    val category: String, // "বিজ্ঞান", "বাণিজ্য", "মানবিক"
    val progressPercent: Int
)
