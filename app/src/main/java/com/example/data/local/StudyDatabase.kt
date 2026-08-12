package com.example.data.local

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.sqlite.db.SupportSQLiteDatabase
import com.example.data.local.dao.*
import com.example.data.local.entities.*
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

@Database(
    entities = [
        NoteEntity::class,
        TaskEntity::class,
        CourseEntity::class,
        ChatMessageEntity::class,
        FlashcardEntity::class,
        McqQuestionEntity::class
    ],
    version = 1,
    exportSchema = false
)
abstract class StudyDatabase : RoomDatabase() {
    abstract fun noteDao(): NoteDao
    abstract fun taskDao(): TaskDao
    abstract fun courseDao(): CourseDao
    abstract fun chatMessageDao(): ChatMessageDao
    abstract fun flashcardDao(): FlashcardDao
    abstract fun mcqDao(): McqDao

    companion object {
        @Volatile
        private var INSTANCE: StudyDatabase? = null

        fun getDatabase(context: Context, scope: CoroutineScope): StudyDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    StudyDatabase::class.java,
                    "study_ai_database"
                )
                .addCallback(DatabaseCallback(scope))
                .build()
                INSTANCE = instance
                instance
            }
        }

        private class DatabaseCallback(
            private val scope: CoroutineScope
        ) : RoomDatabase.Callback() {
            override fun onCreate(db: SupportSQLiteDatabase) {
                super.onCreate(db)
                INSTANCE?.let { database ->
                    scope.launch(Dispatchers.IO) {
                        populateDatabase(database)
                    }
                }
            }
        }

        suspend fun populateDatabase(db: StudyDatabase) {
            // Seed Courses
            db.courseDao().insertAll(
                listOf(
                    CourseEntity(title = "Physics 1st Paper", chapter = "Chapter 4: Motion", category = "Science", progressPercent = 65),
                    CourseEntity(title = "Chemistry 1st Paper", chapter = "Chapter 4: Atomic Structure", category = "Science", progressPercent = 40),
                    CourseEntity(title = "Higher Math 1st Paper", chapter = "Chapter 2: Matrices", category = "Science", progressPercent = 70),
                    CourseEntity(title = "English 1st Paper", chapter = "The Passage", category = "Humanities", progressPercent = 30),
                    CourseEntity(title = "Biology 1st Paper", chapter = "Chapter 3: Cell Chemistry", category = "Science", progressPercent = 55)
                )
            )

            // Seed Notes
            db.noteDao().insertAll(
                listOf(
                    NoteEntity(subject = "Physics 1st Paper", chapter = "Motion & Force", noteCount = "12 Notes", category = "All Notes"),
                    NoteEntity(subject = "Chemistry 1st Paper", chapter = "Atomic Models", noteCount = "8 Notes", category = "All Notes"),
                    NoteEntity(subject = "Higher Math 1st Paper", chapter = "Matrices & Determinants", noteCount = "15 Notes", category = "All Notes"),
                    NoteEntity(subject = "Biology 1st Paper", chapter = "Cell Structure", noteCount = "10 Notes", category = "All Notes")
                )
            )

            // Seed Tasks
            db.taskDao().insertAll(
                listOf(
                    TaskEntity(subject = "Physics", chapter = "Chapter 4: Motion", timeSlot = "08:00 - 09:30 AM", isCompleted = true, dateString = "2024-05-20"),
                    TaskEntity(subject = "Chemistry", chapter = "Chapter 4: Atomic Structure", timeSlot = "10:00 - 11:30 AM", isCompleted = true, dateString = "2024-05-20"),
                    TaskEntity(subject = "Math", chapter = "Chapter 2: Matrices", timeSlot = "01:00 - 02:30 PM", isCompleted = false, dateString = "2024-05-20"),
                    TaskEntity(subject = "English", chapter = "The Passage", timeSlot = "04:00 - 05:00 PM", isCompleted = false, dateString = "2024-05-20")
                )
            )

            // Seed Chat Messages
            db.chatMessageDao().insertAll(
                listOf(
                    ChatMessageEntity(
                        sender = "AI",
                        text = "I'm your AI Tutor! Ask me any question, and I'll help you learn! 💚"
                    ),
                    ChatMessageEntity(
                        sender = "USER",
                        text = "What is Newton's Second Law of Motion? Explain with an example."
                    ),
                    ChatMessageEntity(
                        sender = "AI",
                        text = "Newton's Second Law states that the rate of change of momentum of a body is directly proportional to the applied force and takes place in the direction of the force.",
                        mathFormula = "F = dp/dt\n\nWhere F = Force, p = Momentum, t = Time\n\nExample: If a force of 10 N is applied to a mass of 2 kg, Acceleration = F/m = 10/2 = 5 m/s²"
                    )
                )
            )

            // Seed Flashcards
            db.flashcardDao().insertAll(
                listOf(
                    FlashcardEntity(question = "What is the full formula of H2O?", answer = "Water - 2 Hydrogen atoms and 1 Oxygen atom."),
                    FlashcardEntity(question = "What is Newton's 1st Law of Motion?", answer = "An object will remain at rest or in uniform motion unless acted upon by an external net force."),
                    FlashcardEntity(question = "What is the main byproduct of photosynthesis?", answer = "Oxygen (O₂)")
                )
            )

            // Seed MCQ Questions
            db.mcqDao().insertAll(
                listOf(
                    McqQuestionEntity(
                        questionText = "What is the mathematical expression for Newton's Second Law?",
                        optionA = "A. F = ma",
                        optionB = "B. F = mv",
                        optionC = "C. F = m/v",
                        optionD = "D. F = ma/2",
                        correctOptionIndex = 0,
                        explanation = "Force = Mass × Acceleration (F = ma)"
                    ),
                    McqQuestionEntity(
                        questionText = "Which particle is NOT present inside an atomic nucleus?",
                        optionA = "A. Proton",
                        optionB = "B. Neutron",
                        optionC = "C. Electron",
                        optionD = "D. None of the above",
                        correctOptionIndex = 2,
                        explanation = "Electrons revolve in orbits outside the nucleus."
                    )
                )
            )
        }
    }
}
