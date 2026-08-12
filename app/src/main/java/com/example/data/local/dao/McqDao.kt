package com.example.data.local.dao

import androidx.room.*
import com.example.data.local.entities.McqQuestionEntity
import kotlinx.coroutines.flow.Flow

@Dao
interface McqDao {
    @Query("SELECT * FROM mcq_questions ORDER BY id ASC")
    fun getAllMcqs(): Flow<List<McqQuestionEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertMcq(mcq: McqQuestionEntity)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertAll(mcqs: List<McqQuestionEntity>)
}
