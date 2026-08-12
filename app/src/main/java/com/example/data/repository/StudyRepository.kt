package com.example.data.repository

import com.example.data.local.StudyDatabase
import com.example.data.local.entities.*
import com.example.data.remote.GeminiService
import kotlinx.coroutines.flow.Flow

class StudyRepository(private val db: StudyDatabase) {

    val allCourses: Flow<List<CourseEntity>> = db.courseDao().getAllCourses()
    val allNotes: Flow<List<NoteEntity>> = db.noteDao().getAllNotes()
    val allTasks: Flow<List<TaskEntity>> = db.taskDao().getAllTasks()
    val allChatMessages: Flow<List<ChatMessageEntity>> = db.chatMessageDao().getAllMessages()
    val allFlashcards: Flow<List<FlashcardEntity>> = db.flashcardDao().getAllFlashcards()
    val allMcqs: Flow<List<McqQuestionEntity>> = db.mcqDao().getAllMcqs()

    suspend fun insertTask(task: TaskEntity) {
        db.taskDao().insertTask(task)
    }

    suspend fun updateTask(task: TaskEntity) {
        db.taskDao().updateTask(task)
    }

    suspend fun insertNote(note: NoteEntity) {
        db.noteDao().insertNote(note)
    }

    suspend fun insertChatMessage(message: ChatMessageEntity) {
        db.chatMessageDao().insertMessage(message)
    }

    suspend fun askAiTutor(prompt: String, userGrade: String = "১১-১২ শ্রেণী (এইচএসসি)") {
        // First insert user message
        val userMsg = ChatMessageEntity(sender = "USER", text = prompt)
        db.chatMessageDao().insertMessage(userMsg)

        // Query Gemini Service with class context
        val responseText = GeminiService.askGeminiTutor(prompt, userGrade)

        // Insert AI response
        val aiMsg = ChatMessageEntity(sender = "AI", text = responseText)
        db.chatMessageDao().insertMessage(aiMsg)
    }

    suspend fun updateFlashcard(flashcard: FlashcardEntity) {
        db.flashcardDao().updateFlashcard(flashcard)
    }

    suspend fun updateCourseProgress(course: CourseEntity) {
        db.courseDao().updateCourse(course)
    }
}
