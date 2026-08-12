package com.example.data.local.entities

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "notes")
data class NoteEntity(
    @PrimaryKey(autoGenerate = true) val id: Int = 0,
    val subject: String,
    val chapter: String,
    val noteCount: String,
    val category: String = "সব নোটস", // "সব নোটস", "আমার নোটস", "শেয়ারকৃত"
    val content: String = "",
    val timestamp: Long = System.currentTimeMillis()
)
