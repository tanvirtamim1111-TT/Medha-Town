package com.example.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.local.StudyDatabase
import com.example.data.local.entities.*
import com.example.data.repository.StudyRepository
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch

enum class ActiveScreen {
    ONBOARDING,
    LOGIN,
    REGISTER,
    PREMIUM,
    HOME,
    COURSES,
    AI_TUTOR_CHAT,
    NOTES,
    PROFILE,
    STUDY_PLANNER,
    PROGRESS,
    MCQ_PRACTICE,
    CAMERA_SCAN,
    FLASHCARDS
}

class StudyViewModel(application: Application) : AndroidViewModel(application) {

    private val repository: StudyRepository

    val courses: StateFlow<List<CourseEntity>>
    val notes: StateFlow<List<NoteEntity>>
    val tasks: StateFlow<List<TaskEntity>>
    val chatMessages: StateFlow<List<ChatMessageEntity>>
    val flashcards: StateFlow<List<FlashcardEntity>>
    val mcqs: StateFlow<List<McqQuestionEntity>>

    private val _isDarkMode = MutableStateFlow(false)
    val isDarkMode: StateFlow<Boolean> = _isDarkMode.asStateFlow()

    private val _currentScreen = MutableStateFlow(ActiveScreen.ONBOARDING)
    val currentScreen: StateFlow<ActiveScreen> = _currentScreen.asStateFlow()

    private val _selectedBottomTab = MutableStateFlow(0)
    val selectedBottomTab: StateFlow<Int> = _selectedBottomTab.asStateFlow()

    private val _isAiLoading = MutableStateFlow(false)
    val isAiLoading: StateFlow<Boolean> = _isAiLoading.asStateFlow()

    private val _selectedGrade = MutableStateFlow("Class 11-12 (HSC)")
    val selectedGrade: StateFlow<String> = _selectedGrade.asStateFlow()

    private val _studentName = MutableStateFlow("Anik")
    val studentName: StateFlow<String> = _studentName.asStateFlow()

    private val _isLoggedIn = MutableStateFlow(false)
    val isLoggedIn: StateFlow<Boolean> = _isLoggedIn.asStateFlow()

    init {
        val database = StudyDatabase.getDatabase(application, viewModelScope)
        repository = StudyRepository(database)

        courses = repository.allCourses.stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5000),
            initialValue = emptyList()
        )

        notes = repository.allNotes.stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5000),
            initialValue = emptyList()
        )

        tasks = repository.allTasks.stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5000),
            initialValue = emptyList()
        )

        chatMessages = repository.allChatMessages.stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5000),
            initialValue = emptyList()
        )

        flashcards = repository.allFlashcards.stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5000),
            initialValue = emptyList()
        )

        mcqs = repository.allMcqs.stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5000),
            initialValue = emptyList()
        )
    }

    fun toggleDarkMode(enabled: Boolean? = null) {
        _isDarkMode.value = enabled ?: !_isDarkMode.value
    }

    fun navigateTo(screen: ActiveScreen) {
        _currentScreen.value = screen
        when (screen) {
            ActiveScreen.HOME -> _selectedBottomTab.value = 0
            ActiveScreen.COURSES -> _selectedBottomTab.value = 1
            ActiveScreen.AI_TUTOR_CHAT -> _selectedBottomTab.value = 2
            ActiveScreen.MCQ_PRACTICE -> _selectedBottomTab.value = 3
            ActiveScreen.PROFILE -> _selectedBottomTab.value = 4
            else -> {}
        }
    }

    fun selectBottomTab(tabIndex: Int) {
        _selectedBottomTab.value = tabIndex
        when (tabIndex) {
            0 -> _currentScreen.value = ActiveScreen.HOME
            1 -> _currentScreen.value = ActiveScreen.COURSES
            2 -> _currentScreen.value = ActiveScreen.AI_TUTOR_CHAT
            3 -> _currentScreen.value = ActiveScreen.MCQ_PRACTICE
            4 -> _currentScreen.value = ActiveScreen.PROFILE
        }
    }

    fun toggleTaskCompletion(task: TaskEntity) {
        viewModelScope.launch {
            repository.updateTask(task.copy(isCompleted = !task.isCompleted))
        }
    }

    fun addNewTask(subject: String, chapter: String, timeSlot: String) {
        viewModelScope.launch {
            repository.insertTask(
                TaskEntity(
                    subject = subject,
                    chapter = chapter,
                    timeSlot = timeSlot,
                    isCompleted = false
                )
            )
        }
    }

    fun addNewNote(subject: String, chapter: String, countText: String) {
        viewModelScope.launch {
            repository.insertNote(
                NoteEntity(
                    subject = subject,
                    chapter = chapter,
                    noteCount = countText,
                    category = "My Notes"
                )
            )
        }
    }

    fun saveAiResponseAsStickyNote(text: String, title: String = "AI Sticky Note") {
        viewModelScope.launch {
            repository.insertNote(
                NoteEntity(
                    subject = title,
                    chapter = "AI Tutor Response",
                    noteCount = "Sticky Note",
                    category = "My Notes",
                    content = text
                )
            )
        }
    }

    fun setUserProfile(name: String, grade: String) {
        if (name.isNotBlank()) _studentName.value = name
        if (grade.isNotBlank()) _selectedGrade.value = grade
        _isLoggedIn.value = true
        navigateTo(ActiveScreen.HOME)
    }

    fun setUserGrade(grade: String) {
        if (grade.isNotBlank()) _selectedGrade.value = grade
    }

    fun logout() {
        _isLoggedIn.value = false
        navigateTo(ActiveScreen.LOGIN)
    }

    fun sendChatMessage(text: String) {
        if (text.isBlank()) return
        viewModelScope.launch {
            _isAiLoading.value = true
            try {
                repository.askAiTutor(text, _selectedGrade.value)
            } finally {
                _isAiLoading.value = false
            }
        }
    }

    fun toggleFlashcardStar(flashcard: FlashcardEntity) {
        viewModelScope.launch {
            repository.updateFlashcard(flashcard.copy(isStarred = !flashcard.isStarred))
        }
    }
}
