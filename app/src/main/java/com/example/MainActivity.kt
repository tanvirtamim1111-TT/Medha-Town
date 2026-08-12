package com.example

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.example.ui.components.BottomNavBar
import com.example.ui.screens.*
import com.example.ui.theme.StudyAITheme
import com.example.viewmodel.ActiveScreen
import com.example.viewmodel.StudyViewModel

class MainActivity : ComponentActivity() {

    private val viewModel: StudyViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        setContent {
            val isDarkMode by viewModel.isDarkMode.collectAsStateWithLifecycle()
            val currentScreen by viewModel.currentScreen.collectAsStateWithLifecycle()
            val selectedTab by viewModel.selectedBottomTab.collectAsStateWithLifecycle()

            val studentName by viewModel.studentName.collectAsStateWithLifecycle()
            val selectedGrade by viewModel.selectedGrade.collectAsStateWithLifecycle()

            val courses by viewModel.courses.collectAsStateWithLifecycle()
            val notes by viewModel.notes.collectAsStateWithLifecycle()
            val tasks by viewModel.tasks.collectAsStateWithLifecycle()
            val chatMessages by viewModel.chatMessages.collectAsStateWithLifecycle()
            val flashcards by viewModel.flashcards.collectAsStateWithLifecycle()
            val mcqs by viewModel.mcqs.collectAsStateWithLifecycle()
            val isAiLoading by viewModel.isAiLoading.collectAsStateWithLifecycle()

            StudyAITheme(darkTheme = isDarkMode) {
                Scaffold(
                    modifier = Modifier.fillMaxSize(),
                    bottomBar = {
                        if (currentScreen != ActiveScreen.ONBOARDING &&
                            currentScreen != ActiveScreen.LOGIN &&
                            currentScreen != ActiveScreen.REGISTER &&
                            currentScreen != ActiveScreen.PREMIUM &&
                            currentScreen != ActiveScreen.CAMERA_SCAN) {
                            BottomNavBar(
                                selectedTab = selectedTab,
                                onTabSelected = { viewModel.selectBottomTab(it) }
                            )
                        }
                    }
                ) { innerPadding ->
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(innerPadding)
                    ) {
                        when (currentScreen) {
                            ActiveScreen.ONBOARDING -> {
                                OnboardingScreen(
                                    onStartClick = { viewModel.navigateTo(ActiveScreen.HOME) },
                                    onLoginClick = { viewModel.navigateTo(ActiveScreen.LOGIN) }
                                )
                            }
                            ActiveScreen.LOGIN -> {
                                LoginScreen(
                                    onLoginSuccess = { name, grade -> viewModel.setUserProfile(name, grade) },
                                    onNavigateToRegister = { viewModel.navigateTo(ActiveScreen.REGISTER) },
                                    onSkip = { grade ->
                                        viewModel.setUserGrade(grade)
                                        viewModel.navigateTo(ActiveScreen.HOME)
                                    }
                                )
                            }
                            ActiveScreen.REGISTER -> {
                                RegisterScreen(
                                    onRegisterSuccess = { name, grade -> viewModel.setUserProfile(name, grade) },
                                    onNavigateToLogin = { viewModel.navigateTo(ActiveScreen.LOGIN) },
                                    onBack = { viewModel.navigateTo(ActiveScreen.LOGIN) }
                                )
                            }
                            ActiveScreen.PREMIUM -> {
                                PremiumScreen(
                                    onBack = { viewModel.navigateTo(ActiveScreen.HOME) },
                                    onPurchaseSuccess = { viewModel.navigateTo(ActiveScreen.HOME) }
                                )
                            }
                            ActiveScreen.HOME -> {
                                HomeScreen(
                                    onNavigate = { viewModel.navigateTo(it) },
                                    onToggleDarkMode = { viewModel.toggleDarkMode() },
                                    isDarkMode = isDarkMode,
                                    studentName = studentName,
                                    selectedGrade = selectedGrade,
                                    onSwitchGrade = { viewModel.setUserGrade(it) }
                                )
                            }
                            ActiveScreen.COURSES -> {
                                CoursesScreen(courses = courses)
                            }
                            ActiveScreen.NOTES -> {
                                NotesScreen(
                                    notes = notes,
                                    onAddNote = { subject, chapter, countText ->
                                        viewModel.addNewNote(subject, chapter, countText)
                                    }
                                )
                            }
                            ActiveScreen.PROFILE -> {
                                ProfileScreen(
                                    isDarkMode = isDarkMode,
                                    onToggleDarkMode = { viewModel.toggleDarkMode() },
                                    onNavigateToPremium = { viewModel.navigateTo(ActiveScreen.PREMIUM) },
                                    onNavigateToLogin = { viewModel.navigateTo(ActiveScreen.LOGIN) },
                                    studentName = studentName,
                                    selectedGrade = selectedGrade,
                                    onLogout = { viewModel.logout() },
                                    onSwitchGrade = { viewModel.setUserGrade(it) }
                                )
                            }
                            ActiveScreen.AI_TUTOR_CHAT -> {
                                AiTutorChatScreen(
                                    messages = chatMessages,
                                    isAiLoading = isAiLoading,
                                    onSendMessage = { viewModel.sendChatMessage(it) },
                                    onBack = { viewModel.navigateTo(ActiveScreen.HOME) },
                                    onSaveNote = { text -> viewModel.saveAiResponseAsStickyNote(text) },
                                    selectedGrade = selectedGrade
                                )
                            }
                            ActiveScreen.STUDY_PLANNER -> {
                                StudyPlannerScreen(
                                    tasks = tasks,
                                    onToggleTask = { viewModel.toggleTaskCompletion(it) },
                                    onAddTask = { subject, chapter, timeSlot ->
                                        viewModel.addNewTask(subject, chapter, timeSlot)
                                    }
                                )
                            }
                            ActiveScreen.PROGRESS -> {
                                ProgressScreen()
                            }
                            ActiveScreen.MCQ_PRACTICE -> {
                                McqPracticeScreen(mcqs = mcqs)
                            }
                            ActiveScreen.CAMERA_SCAN -> {
                                CameraScanScreen(
                                    onBack = { viewModel.navigateTo(ActiveScreen.HOME) }
                                )
                            }
                            ActiveScreen.FLASHCARDS -> {
                                FlashcardsScreen(
                                    flashcards = flashcards,
                                    onToggleStar = { viewModel.toggleFlashcardStar(it) }
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}
