package com.example.ui.screens

import android.widget.Toast
import androidx.compose.animation.*
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.*
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.local.entities.McqQuestionEntity
import com.example.ui.theme.StudyAccentGreen
import com.example.ui.theme.StudyPrimary

// Enums for connected Practice Sub-screens
enum class PracticeSubView {
    HOME,             // 1. Practice Home
    SETUP,            // 2. Practice Setup
    TOPICS,           // 3. Subject/Topic Screen
    MCQ_SOLVE,        // 4. MCQ Practice Screen
    EXPLANATION,      // 5. Answer Explanation
    CQ_PRACTICE,      // 6. CQ / Written Practice
    RESULT,           // 7. Result Screen
    REVIEW,           // 8. Review Answers
    PERFORMANCE,      // 9. Performance Dashboard
    WEAK_TOPICS,      // 10. Weak Topics
    MOCK_TEST,        // 11. Mock Test
    MOCK_RESULT,      // 12. Mock Test Result
    HISTORY,          // 13. Practice History
    SETTINGS          // 14. Practice Settings
}

@Composable
fun McqPracticeScreen(
    mcqs: List<McqQuestionEntity> = emptyList()
) {
    var currentSubView by remember { mutableStateOf(PracticeSubView.HOME) }
    var selectedClass by remember { mutableStateOf("১০ম") }
    var selectedSubject by remember { mutableStateOf("গণিত") }
    var selectedTopic by remember { mutableStateOf("বীজগণিতীয় রাশি") }
    var selectedDifficulty by remember { mutableStateOf("মাঝারি") }
    var selectedQuestionCount by remember { mutableStateOf(20) }
    var isTimerEnabled by remember { mutableStateOf(true) }

    // Practice solve state
    var currentQuestionIndex by remember { mutableStateOf(0) }
    var selectedOptionIndex by remember { mutableStateOf<Int?>(1) } // Default B for demo matching mockup
    var isSubmitted by remember { mutableStateOf(false) }
    val userAnswers = remember { mutableStateMapOf<Int, Int>() }
    val bookmarkedQuestions = remember { mutableStateListOf<Int>() }

    val context = LocalContext.current

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
    ) {
        // Quick Flow Top Tab Switcher (Allows seamless previewing of all 14 screens)
        Surface(
            color = MaterialTheme.colorScheme.surface,
            shadowElevation = 1.dp
        ) {
            LazyRow(
                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                val flowTabs = listOf(
                    PracticeSubView.HOME to "🏠 হোম",
                    PracticeSubView.SETUP to "⚙️ সেটআপ",
                    PracticeSubView.TOPICS to "📚 টপিক",
                    PracticeSubView.MCQ_SOLVE to "✏️ MCQ প্র্যাকটিস",
                    PracticeSubView.EXPLANATION to "💡 উত্তর ব্যাখ্যা",
                    PracticeSubView.CQ_PRACTICE to "📝 CQ প্র্যাকটিস",
                    PracticeSubView.RESULT to "🏆 ফলাফল",
                    PracticeSubView.REVIEW to "🔍 উত্তর রিভিউ",
                    PracticeSubView.PERFORMANCE to "📊 পারফর্ম্যান্স",
                    PracticeSubView.WEAK_TOPICS to "🎯 দুর্বল টপিক",
                    PracticeSubView.MOCK_TEST to "⏱️ মক টেস্ট",
                    PracticeSubView.MOCK_RESULT to "🥇 মক ফলাফল",
                    PracticeSubView.HISTORY to "📜 হিস্ট্রি",
                    PracticeSubView.SETTINGS to "🛠️ সেটিংস"
                )

                items(flowTabs) { (view, label) ->
                    FilterChip(
                        selected = currentSubView == view,
                        onClick = { currentSubView = view },
                        label = { Text(label, fontSize = 11.sp, fontWeight = FontWeight.Bold) },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = StudyPrimary,
                            selectedLabelColor = Color.White,
                            containerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f),
                            labelColor = MaterialTheme.colorScheme.onSurface
                        ),
                        shape = RoundedCornerShape(16.dp)
                    )
                }
            }
        }

        // Sub View Routing
        Box(modifier = Modifier.weight(1f)) {
            when (currentSubView) {
                PracticeSubView.HOME -> PracticeHomeScreen(
                    onNavigateToSetup = { currentSubView = PracticeSubView.SETUP },
                    onNavigateToTopics = { currentSubView = PracticeSubView.TOPICS },
                    onNavigateToMcq = { currentSubView = PracticeSubView.MCQ_SOLVE },
                    onNavigateToCq = { currentSubView = PracticeSubView.CQ_PRACTICE },
                    onNavigateToPerformance = { currentSubView = PracticeSubView.PERFORMANCE },
                    onNavigateToWeakTopics = { currentSubView = PracticeSubView.WEAK_TOPICS },
                    onNavigateToMockTest = { currentSubView = PracticeSubView.MOCK_TEST },
                    onNavigateToHistory = { currentSubView = PracticeSubView.HISTORY },
                    onNavigateToSettings = { currentSubView = PracticeSubView.SETTINGS }
                )

                PracticeSubView.SETUP -> PracticeSetupScreen(
                    selectedClass = selectedClass,
                    onClassSelected = { selectedClass = it },
                    selectedSubject = selectedSubject,
                    onSubjectSelected = {
                        selectedSubject = it
                        currentSubView = PracticeSubView.TOPICS
                    },
                    selectedDifficulty = selectedDifficulty,
                    onDifficultySelected = { selectedDifficulty = it },
                    selectedQuestionCount = selectedQuestionCount,
                    onQuestionCountSelected = { selectedQuestionCount = it },
                    isTimerEnabled = isTimerEnabled,
                    onTimerToggle = { isTimerEnabled = it },
                    onStartPractice = { currentSubView = PracticeSubView.MCQ_SOLVE },
                    onBack = { currentSubView = PracticeSubView.HOME }
                )

                PracticeSubView.TOPICS -> SubjectTopicScreen(
                    subjectName = selectedSubject,
                    onSelectTopic = { topic ->
                        selectedTopic = topic
                        currentSubView = PracticeSubView.MCQ_SOLVE
                    },
                    onBack = { currentSubView = PracticeSubView.SETUP }
                )

                PracticeSubView.MCQ_SOLVE -> McqSolveScreen(
                    currentQuestionIndex = currentQuestionIndex,
                    totalQuestions = selectedQuestionCount,
                    selectedOptionIndex = selectedOptionIndex,
                    onOptionSelected = { idx ->
                        selectedOptionIndex = idx
                        userAnswers[currentQuestionIndex] = idx
                    },
                    onNext = {
                        if (currentQuestionIndex < selectedQuestionCount - 1) {
                            currentQuestionIndex++
                            selectedOptionIndex = userAnswers[currentQuestionIndex]
                        } else {
                            currentSubView = PracticeSubView.RESULT
                        }
                    },
                    onPrevious = {
                        if (currentQuestionIndex > 0) {
                            currentQuestionIndex--
                            selectedOptionIndex = userAnswers[currentQuestionIndex]
                        }
                    },
                    onViewExplanation = { currentSubView = PracticeSubView.EXPLANATION },
                    onSubmit = { currentSubView = PracticeSubView.RESULT },
                    onToggleBookmark = {
                        if (bookmarkedQuestions.contains(currentQuestionIndex)) {
                            bookmarkedQuestions.remove(currentQuestionIndex)
                        } else {
                            bookmarkedQuestions.add(currentQuestionIndex)
                        }
                        Toast.makeText(context, "প্রশ্নটি বুকমার্ক করা হয়েছে", Toast.LENGTH_SHORT).show()
                    },
                    isBookmarked = bookmarkedQuestions.contains(currentQuestionIndex),
                    onBack = { currentSubView = PracticeSubView.HOME }
                )

                PracticeSubView.EXPLANATION -> AnswerExplanationScreen(
                    onBack = { currentSubView = PracticeSubView.MCQ_SOLVE },
                    onPracticeSimilar = {
                        currentQuestionIndex = (currentQuestionIndex + 1) % selectedQuestionCount
                        selectedOptionIndex = null
                        currentSubView = PracticeSubView.MCQ_SOLVE
                    }
                )

                PracticeSubView.CQ_PRACTICE -> CqPracticeScreen(
                    onBack = { currentSubView = PracticeSubView.HOME },
                    onFinishEvaluation = { currentSubView = PracticeSubView.RESULT }
                )

                PracticeSubView.RESULT -> ResultScreen(
                    onReviewAnswers = { currentSubView = PracticeSubView.REVIEW },
                    onRetry = {
                        currentQuestionIndex = 0
                        selectedOptionIndex = null
                        userAnswers.clear()
                        currentSubView = PracticeSubView.MCQ_SOLVE
                    },
                    onContinueLearning = { currentSubView = PracticeSubView.HOME }
                )

                PracticeSubView.REVIEW -> ReviewAnswersScreen(
                    onBack = { currentSubView = PracticeSubView.RESULT },
                    onViewExplanation = { currentSubView = PracticeSubView.EXPLANATION }
                )

                PracticeSubView.PERFORMANCE -> PerformanceDashboardScreen(
                    onBack = { currentSubView = PracticeSubView.HOME },
                    onPracticeWeak = { currentSubView = PracticeSubView.WEAK_TOPICS }
                )

                PracticeSubView.WEAK_TOPICS -> WeakTopicsScreen(
                    onBack = { currentSubView = PracticeSubView.HOME },
                    onStartTargetedPractice = { currentSubView = PracticeSubView.MCQ_SOLVE }
                )

                PracticeSubView.MOCK_TEST -> MockTestSetupScreen(
                    onBack = { currentSubView = PracticeSubView.HOME },
                    onStartTest = { currentSubView = PracticeSubView.MOCK_RESULT }
                )

                PracticeSubView.MOCK_RESULT -> MockTestResultScreen(
                    onBack = { currentSubView = PracticeSubView.HOME },
                    onRetry = { currentSubView = PracticeSubView.MOCK_TEST },
                    onReview = { currentSubView = PracticeSubView.REVIEW }
                )

                PracticeSubView.HISTORY -> PracticeHistoryScreen(
                    onBack = { currentSubView = PracticeSubView.HOME },
                    onReviewAttempt = { currentSubView = PracticeSubView.REVIEW }
                )

                PracticeSubView.SETTINGS -> PracticeSettingsScreen(
                    onBack = { currentSubView = PracticeSubView.HOME },
                    onSave = {
                        Toast.makeText(context, "সেটিংস সংরক্ষিত হয়েছে", Toast.LENGTH_SHORT).show()
                        currentSubView = PracticeSubView.HOME
                    }
                )
            }
        }
    }
}

// ==========================================
// 1. PRACTICE HOME
// ==========================================
@Composable
private fun PracticeHomeScreen(
    onNavigateToSetup: () -> Unit,
    onNavigateToTopics: () -> Unit,
    onNavigateToMcq: () -> Unit,
    onNavigateToCq: () -> Unit,
    onNavigateToPerformance: () -> Unit,
    onNavigateToWeakTopics: () -> Unit,
    onNavigateToMockTest: () -> Unit,
    onNavigateToHistory: () -> Unit,
    onNavigateToSettings: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp)
    ) {
        // Top Header
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column {
                Text(
                    text = "প্র্যাকটিস 🎯",
                    fontSize = 24.sp,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onBackground
                )
                Text(
                    text = "অভ্যাসেই পারদর্শিতা! নিয়মিত অনুশীলনে তৈরি হও।",
                    fontSize = 12.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }

            Row {
                IconButton(onClick = onNavigateToHistory) {
                    Icon(Icons.Default.History, contentDescription = "History", tint = StudyPrimary)
                }
                IconButton(onClick = onNavigateToSettings) {
                    Icon(Icons.Default.Settings, contentDescription = "Settings")
                }
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        // AI Practice Hero Card
        Card(
            modifier = Modifier
                .fillMaxWidth()
                .clickable { onNavigateToSetup() },
            shape = RoundedCornerShape(24.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            elevation = CardDefaults.cardElevation(defaultElevation = 4.dp)
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(
                        Brush.horizontalGradient(
                            colors = listOf(
                                StudyPrimary,
                                Color(0xFF7C3AED)
                            )
                        )
                    )
                    .padding(20.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "চর্চা করো, দক্ষতা বাড়াও 🚀",
                            fontSize = 18.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color.White
                        )
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(
                            text = "বিষয়ভিত্তিক প্রশ্ন প্র্যাকটিস করো এবং নিজেকে আরও ভালোভাবে প্রস্তুত করো!",
                            fontSize = 12.sp,
                            color = Color.White.copy(alpha = 0.85f),
                            lineHeight = 17.sp
                        )
                        Spacer(modifier = Modifier.height(16.dp))

                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = Color.White
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = "চর্চা শুরু করুন ➔",
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = StudyPrimary
                                )
                            }
                        }
                    }

                    Spacer(modifier = Modifier.width(12.dp))

                    Box(
                        modifier = Modifier
                            .size(70.dp)
                            .clip(CircleShape)
                            .background(Color.White.copy(alpha = 0.2f)),
                        contentAlignment = Alignment.Center
                    ) {
                        Text("🤖", fontSize = 38.sp)
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        // Today's Goal & Practice Stats Row
        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(20.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text("আজকের লক্ষ্য 🎯", fontSize = 13.sp, fontWeight = FontWeight.Bold)
                        Text("৩ / ১০ সেট সম্পন্ন", fontSize = 12.sp, color = StudyPrimary, fontWeight = FontWeight.Bold)
                    }

                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Surface(
                            color = Color(0xFFFFF3DC),
                            shape = RoundedCornerShape(12.dp)
                        ) {
                            Text("🔥 স্ট্রিক: ৭ দিন", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFFD97706), modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp))
                        }
                        Surface(
                            color = Color(0xFFE0F2FE),
                            shape = RoundedCornerShape(12.dp)
                        ) {
                            Text("⏱️ ১২ ঘণ্টা ৩০ মি.", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0369A1), modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp))
                        }
                    }
                }

                Spacer(modifier = Modifier.height(10.dp))

                LinearProgressIndicator(
                    progress = { 0.3f },
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(8.dp)
                        .clip(RoundedCornerShape(4.dp)),
                    color = StudyPrimary,
                    trackColor = StudyPrimary.copy(alpha = 0.15f)
                )
            }
        }

        Spacer(modifier = Modifier.height(20.dp))

        // Quick Actions Grid (8 Features)
        Text(
            text = "কুইক একশন ✨",
            fontSize = 16.sp,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.onBackground
        )

        Spacer(modifier = Modifier.height(10.dp))

        val quickActions = listOf(
            Triple("MCQ প্র্যাকটিস", "📝", onNavigateToSetup),
            Triple("CQ প্র্যাকটিস", "✍️", onNavigateToCq),
            Triple("মক টেস্ট", "⏱️", onNavigateToMockTest),
            Triple("টপিক প্র্যাকটিস", "📚", onNavigateToTopics),
            Triple("গত পরীক্ষার প্রশ্ন", "🏛️", onNavigateToMcq),
            Triple("মৌলিক কুইজ", "🎯", onNavigateToMcq),
            Triple("দ্রুত রিভিশন", "⚡", onNavigateToWeakTopics),
            Triple("দুর্বল টপিক", "💔", onNavigateToWeakTopics)
        )

        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            for (i in quickActions.indices step 2) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    val act1 = quickActions[i]
                    val act2 = if (i + 1 < quickActions.size) quickActions[i + 1] else null

                    QuickActionCard(
                        title = act1.first,
                        icon = act1.second,
                        modifier = Modifier.weight(1f),
                        onClick = act1.third
                    )

                    if (act2 != null) {
                        QuickActionCard(
                            title = act2.first,
                            icon = act2.second,
                            modifier = Modifier.weight(1f),
                            onClick = act2.third
                        )
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(20.dp))

        // Weak Topics Highlight Card
        Card(
            modifier = Modifier
                .fillMaxWidth()
                .clickable { onNavigateToWeakTopics() },
            shape = RoundedCornerShape(20.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
        ) {
            Row(
                modifier = Modifier.padding(16.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier
                        .size(46.dp)
                        .clip(CircleShape)
                        .background(Color(0xFFFEE2E2)),
                    contentAlignment = Alignment.Center
                ) {
                    Text("⚠️", fontSize = 22.sp)
                }

                Spacer(modifier = Modifier.width(12.dp))

                Column(modifier = Modifier.weight(1f)) {
                    Text("দুর্বল টপিক চিহ্নিত হয়েছে 🎯", fontWeight = FontWeight.Bold, fontSize = 14.sp)
                    Text("ত্রিকোণমিতি ও সমীকরণে দুর্বলতা রয়েছে (৩০% সঠিকতা)।", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }

                Icon(Icons.Default.ChevronRight, contentDescription = null, tint = StudyPrimary)
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        // Performance Dashboard Link Banner
        Card(
            modifier = Modifier
                .fillMaxWidth()
                .clickable { onNavigateToPerformance() },
            shape = RoundedCornerShape(20.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
        ) {
            Row(
                modifier = Modifier.padding(16.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier
                        .size(46.dp)
                        .clip(CircleShape)
                        .background(StudyPrimary.copy(alpha = 0.12f)),
                    contentAlignment = Alignment.Center
                ) {
                    Text("📊", fontSize = 22.sp)
                }

                Spacer(modifier = Modifier.width(12.dp))

                Column(modifier = Modifier.weight(1f)) {
                    Text("পারফর্ম্যান্স ড্যাশবোর্ড দেখুন", fontWeight = FontWeight.Bold, fontSize = 14.sp)
                    Text("আপনার সামগ্রিক অগ্রগতি ও সঠিকতার হার দেখুন", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }

                Text("দেখুন ➔", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = StudyPrimary)
            }
        }

        Spacer(modifier = Modifier.height(20.dp))
    }
}

@Composable
private fun QuickActionCard(
    title: String,
    icon: String,
    modifier: Modifier = Modifier,
    onClick: () -> Unit
) {
    Card(
        modifier = modifier.clickable { onClick() },
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
    ) {
        Row(
            modifier = Modifier.padding(12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(38.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .background(StudyPrimary.copy(alpha = 0.08f)),
                contentAlignment = Alignment.Center
            ) {
                Text(text = icon, fontSize = 20.sp)
            }
            Spacer(modifier = Modifier.width(10.dp))
            Text(
                text = title,
                fontSize = 12.sp,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.onSurface,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}

// ==========================================
// 2. PRACTICE SETUP
// ==========================================
@Composable
private fun PracticeSetupScreen(
    selectedClass: String,
    onClassSelected: (String) -> Unit,
    selectedSubject: String,
    onSubjectSelected: (String) -> Unit,
    selectedDifficulty: String,
    onDifficultySelected: (String) -> Unit,
    selectedQuestionCount: Int,
    onQuestionCountSelected: (Int) -> Unit,
    isTimerEnabled: Boolean,
    onTimerToggle: (Boolean) -> Unit,
    onStartPractice: () -> Unit,
    onBack: () -> Unit
) {
    val classes = listOf("৬ষ্ঠ", "৭ম", "৮ম", "৯ম", "১০ম")
    val subjects = listOf(
        "বাংলা ১ম পত্র" to "📚",
        "বাংলা ২য় পত্র" to "📖",
        "ইংরেজি ১ম পত্র" to "🅰️",
        "ইংরেজি ২য় পত্র" to "🔤",
        "গণিত" to "📐",
        "বিজ্ঞান" to "🔬",
        "তথ্য ও যোগাযোগ প্রযুক্তি" to "💻",
        "বাংলাদেশ ও বিশ্বপরিচয়" to "🌐",
        "ধর্ম ও নৈতিক শিক্ষা" to "🕌"
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp)
    ) {
        // Top Bar
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(onClick = onBack) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
            }
            Text(
                text = "প্র্যাকটিস শুরু করুন",
                fontSize = 18.sp,
                fontWeight = FontWeight.Bold,
                modifier = Modifier.padding(start = 8.dp)
            )
        }

        Spacer(modifier = Modifier.height(16.dp))

        // Class Selection
        Text("শ্রেণি নির্বাচন করুন", fontSize = 14.sp, fontWeight = FontWeight.Bold)
        Spacer(modifier = Modifier.height(8.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            classes.forEach { cls ->
                val isSelected = cls == selectedClass
                Button(
                    onClick = { onClassSelected(cls) },
                    colors = ButtonDefaults.buttonColors(
                        containerColor = if (isSelected) StudyPrimary else MaterialTheme.colorScheme.surface,
                        contentColor = if (isSelected) Color.White else MaterialTheme.colorScheme.onSurface
                    ),
                    shape = RoundedCornerShape(20.dp),
                    contentPadding = PaddingValues(horizontal = 16.dp, vertical = 6.dp)
                ) {
                    Text(cls, fontSize = 13.sp, fontWeight = FontWeight.Bold)
                }
            }
        }

        Spacer(modifier = Modifier.height(20.dp))

        // Subject Selection Grid
        Text("বিষয় নির্বাচন করুন", fontSize = 14.sp, fontWeight = FontWeight.Bold)
        Spacer(modifier = Modifier.height(10.dp))

        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            for (i in subjects.indices step 3) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    for (j in i until minOf(i + 3, subjects.size)) {
                        val (subj, icon) = subjects[j]
                        val isSelected = subj == selectedSubject

                        Card(
                            modifier = Modifier
                                .weight(1f)
                                .clickable { onSubjectSelected(subj) },
                            shape = RoundedCornerShape(16.dp),
                            colors = CardDefaults.cardColors(
                                containerColor = if (isSelected) StudyPrimary.copy(alpha = 0.12f) else MaterialTheme.colorScheme.surface
                            ),
                            border = if (isSelected) BorderStroke(1.5.dp, StudyPrimary) else null
                        ) {
                            Column(
                                modifier = Modifier
                                    .padding(12.dp)
                                    .fillMaxWidth(),
                                horizontalAlignment = Alignment.CenterHorizontally
                            ) {
                                Text(icon, fontSize = 24.sp)
                                Spacer(modifier = Modifier.height(6.dp))
                                Text(
                                    subj,
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    textAlign = TextAlign.Center,
                                    maxLines = 2,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                        }
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(20.dp))

        // AI Smart Suggestion Button
        Card(
            modifier = Modifier
                .fillMaxWidth()
                .clickable { onStartPractice() },
            shape = RoundedCornerShape(18.dp),
            colors = CardDefaults.cardColors(containerColor = StudyPrimary.copy(alpha = 0.1f))
        ) {
            Row(
                modifier = Modifier.padding(14.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.Center
            ) {
                Text("✨", fontSize = 18.sp)
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    "স্মার্ট প্র্যাকটিস (AI সাজেশন)",
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Bold,
                    color = StudyPrimary
                )
            }
        }

        Spacer(modifier = Modifier.height(20.dp))

        // Difficulty Selection
        Text("কঠিনতার মাত্রা", fontSize = 14.sp, fontWeight = FontWeight.Bold)
        Spacer(modifier = Modifier.height(8.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            listOf("সহজ", "মাঝারি", "কঠিন").forEach { diff ->
                val isSelected = diff == selectedDifficulty
                FilterChip(
                    selected = isSelected,
                    onClick = { onDifficultySelected(diff) },
                    label = { Text(diff, fontSize = 12.sp, fontWeight = FontWeight.Bold) },
                    colors = FilterChipDefaults.filterChipColors(
                        selectedContainerColor = StudyPrimary,
                        selectedLabelColor = Color.White
                    ),
                    shape = RoundedCornerShape(16.dp)
                )
            }
        }

        Spacer(modifier = Modifier.height(20.dp))

        // Question Count Selection
        Text("প্রশ্ন সংখ্যা", fontSize = 14.sp, fontWeight = FontWeight.Bold)
        Spacer(modifier = Modifier.height(8.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            listOf(10, 20, 30, 50).forEach { cnt ->
                val isSelected = cnt == selectedQuestionCount
                FilterChip(
                    selected = isSelected,
                    onClick = { onQuestionCountSelected(cnt) },
                    label = { Text("$cnt টি", fontSize = 12.sp, fontWeight = FontWeight.Bold) },
                    colors = FilterChipDefaults.filterChipColors(
                        selectedContainerColor = StudyPrimary,
                        selectedLabelColor = Color.White
                    ),
                    shape = RoundedCornerShape(16.dp)
                )
            }
        }

        Spacer(modifier = Modifier.height(28.dp))

        // Start Practice Button
        Button(
            onClick = onStartPractice,
            modifier = Modifier
                .fillMaxWidth()
                .height(52.dp),
            colors = ButtonDefaults.buttonColors(containerColor = StudyPrimary),
            shape = RoundedCornerShape(16.dp)
        ) {
            Text("প্র্যাকটিস শুরু করুন ➔", fontSize = 15.sp, fontWeight = FontWeight.Bold)
        }
    }
}

// ==========================================
// 3. SUBJECT/TOPIC SCREEN
// ==========================================
@Composable
private fun SubjectTopicScreen(
    subjectName: String,
    onSelectTopic: (String) -> Unit,
    onBack: () -> Unit
) {
    var selectedTab by remember { mutableStateOf("সকল টপিক") }

    val topics = listOf(
        Triple("বাস্তব সংখ্যা", "২০ প্রশ্ন", 0.75f),
        Triple("বীজগণিতীয় রাশি", "১৬ প্রশ্ন", 0.60f),
        Triple("সমীকরণ ও অসমীকরণ", "২৫ প্রশ্ন", 0.40f),
        Triple("জ্যামিতি", "২০ প্রশ্ন", 0.80f),
        Triple("ত্রিকোণমিতি (দুর্বল টপিক)", "১৬ প্রশ্ন", 0.30f),
        Triple("পরিসংখ্যান", "১০ প্রশ্ন", 0.50f)
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
    ) {
        // Header Bar
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(onClick = onBack) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                }
                Text(subjectName, fontSize = 20.sp, fontWeight = FontWeight.Bold)
            }

            Surface(
                color = Color(0xFFFFF3DC),
                shape = RoundedCornerShape(12.dp)
            ) {
                Text("🔥 স্ট্রিক: ৭ দিন", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFFD97706), modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp))
            }
        }

        Spacer(modifier = Modifier.height(14.dp))

        // Filter Pills
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            listOf("সকল টপিক", "আমার দুর্বল টপিক", "সম্পন্ন").forEach { tab ->
                val isSelected = tab == selectedTab
                Button(
                    onClick = { selectedTab = tab },
                    colors = ButtonDefaults.buttonColors(
                        containerColor = if (isSelected) StudyPrimary else MaterialTheme.colorScheme.surface,
                        contentColor = if (isSelected) Color.White else MaterialTheme.colorScheme.onSurface
                    ),
                    shape = RoundedCornerShape(20.dp),
                    contentPadding = PaddingValues(horizontal = 14.dp, vertical = 6.dp)
                ) {
                    Text(tab, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                }
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        // Topic Cards List
        LazyColumn(
            modifier = Modifier.weight(1f),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            items(topics) { (title, count, progress) ->
                val isWeak = title.contains("দুর্বল")

                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable { onSelectTopic(title) },
                    shape = RoundedCornerShape(18.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Box(
                                    modifier = Modifier
                                        .size(38.dp)
                                        .clip(RoundedCornerShape(10.dp))
                                        .background(if (isWeak) Color(0xFFFEE2E2) else StudyPrimary.copy(alpha = 0.1f)),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text(if (isWeak) "⚠️" else "📘", fontSize = 18.sp)
                                }
                                Spacer(modifier = Modifier.width(10.dp))
                                Column {
                                    Text(title, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                                    Text(count, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                }
                            }

                            Text("${(progress * 100).toInt()}%", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = StudyPrimary)
                        }

                        Spacer(modifier = Modifier.height(10.dp))

                        LinearProgressIndicator(
                            progress = { progress },
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(6.dp)
                                .clip(RoundedCornerShape(3.dp)),
                            color = if (isWeak) Color.Red else StudyPrimary,
                            trackColor = MaterialTheme.colorScheme.surfaceVariant
                        )
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(12.dp))

        // Bottom CTA
        Button(
            onClick = { onSelectTopic("বীজগণিতীয় রাশি") },
            modifier = Modifier
                .fillMaxWidth()
                .height(50.dp),
            colors = ButtonDefaults.buttonColors(containerColor = StudyPrimary),
            shape = RoundedCornerShape(16.dp)
        ) {
            Text("⚡ ব্যাডজ প্র্যাকটিস শুরু করুন", fontSize = 14.sp, fontWeight = FontWeight.Bold)
        }
    }
}

// ==========================================
// 4. MCQ PRACTICE SCREEN
// ==========================================
@Composable
private fun McqSolveScreen(
    currentQuestionIndex: Int,
    totalQuestions: Int,
    selectedOptionIndex: Int?,
    onOptionSelected: (Int) -> Unit,
    onNext: () -> Unit,
    onPrevious: () -> Unit,
    onViewExplanation: () -> Unit,
    onSubmit: () -> Unit,
    onToggleBookmark: () -> Unit,
    isBookmarked: Boolean,
    onBack: () -> Unit
) {
    val options = listOf(
        "A. বর্গের যোগের সূত্র",
        "B. বর্গের বিয়োগের সূত্র",
        "C. ঘনকের সূত্র",
        "D. দুই চলকের সূত্র"
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .padding(16.dp)
    ) {
        // Top status bar
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(onClick = onBack) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
            }

            Surface(
                color = StudyPrimary.copy(alpha = 0.1f),
                shape = RoundedCornerShape(20.dp)
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(Icons.Default.Timer, contentDescription = null, tint = StudyPrimary, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("09:45", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = StudyPrimary)
                }
            }

            Row {
                IconButton(onClick = onToggleBookmark) {
                    Icon(
                        imageVector = if (isBookmarked) Icons.Default.Bookmark else Icons.Outlined.BookmarkBorder,
                        contentDescription = "Bookmark",
                        tint = StudyPrimary
                    )
                }
            }
        }

        Spacer(modifier = Modifier.height(12.dp))

        // Progress Badges
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text("প্রশ্ন ${currentQuestionIndex + 1} / $totalQuestions", fontSize = 13.sp, fontWeight = FontWeight.Bold)

            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                Surface(
                    color = StudyPrimary.copy(alpha = 0.12f),
                    shape = RoundedCornerShape(10.dp)
                ) {
                    Text("MCQ", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = StudyPrimary, modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp))
                }
                Surface(
                    color = StudyAccentGreen.copy(alpha = 0.15f),
                    shape = RoundedCornerShape(10.dp)
                ) {
                    Text("১ পয়েন্ট", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = StudyAccentGreen, modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp))
                }
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        // Question Text Box with Math Formula
        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(20.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
        ) {
            Column(modifier = Modifier.padding(18.dp)) {
                Text(
                    text = "(x + 3)(x - 3) = x² - 9 এই সূত্রটি কোন ধরনের সূত্র?",
                    fontSize = 17.sp,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onBackground,
                    lineHeight = 24.sp
                )
            }
        }

        Spacer(modifier = Modifier.height(20.dp))

        // 4 Options List
        Column(
            modifier = Modifier.weight(1f),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            options.forEachIndexed { index, optionText ->
                val isSelected = selectedOptionIndex == index
                val isCorrect = index == 1 // B is correct in demo mockup

                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable { onOptionSelected(index) },
                    shape = RoundedCornerShape(16.dp),
                    colors = CardDefaults.cardColors(
                        containerColor = when {
                            isSelected && isCorrect -> StudyAccentGreen.copy(alpha = 0.15f)
                            isSelected -> StudyPrimary.copy(alpha = 0.12f)
                            else -> MaterialTheme.colorScheme.surface
                        }
                    ),
                    border = when {
                        isSelected && isCorrect -> BorderStroke(2.dp, StudyAccentGreen)
                        isSelected -> BorderStroke(2.dp, StudyPrimary)
                        else -> null
                    }
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(16.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = optionText,
                            fontSize = 15.sp,
                            fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium,
                            color = if (isSelected && isCorrect) StudyAccentGreen else MaterialTheme.colorScheme.onSurface
                        )

                        if (isSelected && isCorrect) {
                            Icon(Icons.Default.CheckCircle, contentDescription = "Correct", tint = StudyAccentGreen)
                        }
                    }
                }
            }
        }

        // Navigation Action Buttons
        Button(
            onClick = onNext,
            modifier = Modifier
                .fillMaxWidth()
                .height(50.dp),
            colors = ButtonDefaults.buttonColors(containerColor = StudyPrimary),
            shape = RoundedCornerShape(16.dp)
        ) {
            Text("পরবর্তী প্রশ্ন ➔", fontSize = 15.sp, fontWeight = FontWeight.Bold)
        }

        Spacer(modifier = Modifier.height(8.dp))

        OutlinedButton(
            onClick = onViewExplanation,
            modifier = Modifier
                .fillMaxWidth()
                .height(48.dp),
            shape = RoundedCornerShape(16.dp)
        ) {
            Text("উত্তর ব্যাখ্যা দেখুন 💡", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = StudyPrimary)
        }

        Spacer(modifier = Modifier.height(10.dp))

        // Bottom Arrow Control Row
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(onClick = onPrevious) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Previous")
            }
            IconButton(onClick = {}) {
                Icon(Icons.Default.GridView, contentDescription = "Grid")
            }
            IconButton(onClick = onNext) {
                Icon(Icons.AutoMirrored.Filled.ArrowForward, contentDescription = "Next")
            }
        }
    }
}

// ==========================================
// 5. ANSWER EXPLANATION
// ==========================================
@Composable
private fun AnswerExplanationScreen(
    onBack: () -> Unit,
    onPracticeSimilar: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp)
    ) {
        // Header
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(onClick = onBack) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                }
                Text("উত্তর ব্যাখ্যা ✨", fontSize = 18.sp, fontWeight = FontWeight.Bold)
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        // Correct Option Box
        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(18.dp),
            colors = CardDefaults.cardColors(containerColor = StudyAccentGreen.copy(alpha = 0.12f)),
            border = BorderStroke(1.5.dp, StudyAccentGreen)
        ) {
            Row(
                modifier = Modifier.padding(16.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(Icons.Default.CheckCircle, contentDescription = null, tint = StudyAccentGreen)
                Spacer(modifier = Modifier.width(10.dp))
                Text(
                    text = "সঠিক উত্তর: B. বর্গের বিয়োগের সূত্র",
                    fontSize = 15.sp,
                    fontWeight = FontWeight.Bold,
                    color = StudyAccentGreen
                )
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        // Detailed Explanation Steps
        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(20.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
        ) {
            Column(modifier = Modifier.padding(18.dp)) {
                Text(
                    text = "ধাপভিত্তিক সমাধান:",
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Bold,
                    color = StudyPrimary
                )

                Spacer(modifier = Modifier.height(10.dp))

                Text(
                    text = "দুইটি সংখ্যার যোগফল ও বিয়োগফলের গুণফল = তাদের বর্গের বিয়োগফল।\n\n" +
                            "অর্থাৎ, (a + b)(a - b) = a² - b²\n\n" +
                            "এখানে, a = x এবং b = 3 বসালে পাই,\n" +
                            "(x + 3)(x - 3) = x² - 3² = x² - 9\n\n" +
                            "সুতরাং, এটি বর্গের বিয়োগের সূত্র।",
                    fontSize = 14.sp,
                    lineHeight = 22.sp,
                    color = MaterialTheme.colorScheme.onSurface
                )
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        // Related Topic Card
        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(18.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
        ) {
            Row(
                modifier = Modifier.padding(14.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("📖", fontSize = 24.sp)
                Spacer(modifier = Modifier.width(10.dp))
                Column(modifier = Modifier.weight(1f)) {
                    Text("সম্পর্কিত টপিক: বীজগণিতীয় সূত্রসমূহ", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                    Text("সম্পূর্ণ নোট দেখতে ট্যাপ করুন", fontSize = 11.sp, color = StudyPrimary)
                }
                Icon(Icons.Default.ChevronRight, contentDescription = null, tint = StudyPrimary)
            }
        }

        Spacer(modifier = Modifier.height(20.dp))

        // Feedback Buttons
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text("এই ব্যাখ্যা কি সহায়ক ছিল?", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                IconButton(onClick = {}) {
                    Icon(Icons.Default.ThumbUp, contentDescription = "Helpful", tint = StudyPrimary)
                }
                IconButton(onClick = {}) {
                    Icon(Icons.Default.ThumbDown, contentDescription = "Not Helpful", tint = Color.Gray)
                }
            }
        }

        Spacer(modifier = Modifier.height(20.dp))

        Button(
            onClick = onPracticeSimilar,
            modifier = Modifier
                .fillMaxWidth()
                .height(50.dp),
            colors = ButtonDefaults.buttonColors(containerColor = StudyPrimary),
            shape = RoundedCornerShape(16.dp)
        ) {
            Text("অনুরূপ প্রশ্ন প্র্যাকটিস করুন ➔", fontSize = 14.sp, fontWeight = FontWeight.Bold)
        }
    }
}

// ==========================================
// 6. CQ / WRITTEN PRACTICE
// ==========================================
@Composable
private fun CqPracticeScreen(
    onBack: () -> Unit,
    onFinishEvaluation: () -> Unit
) {
    var answerText by remember { mutableStateOf("") }
    var isEvaluated by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp)
    ) {
        // Header
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(onClick = onBack) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
            }
            Text("CQ / সৃজনশীল প্রশ্ন প্র্যাকটিস ✍️", fontSize = 18.sp, fontWeight = FontWeight.Bold)
        }

        Spacer(modifier = Modifier.height(14.dp))

        // Question Box
        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(20.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text("উদ্দীপক:", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = StudyPrimary)
                Spacer(modifier = Modifier.height(4.dp))
                Text("একটি সমকোণী ত্রিভুজের অতিভুজ ১৩ সেমি এবং ভূমি ১২ সেমি।", fontSize = 14.sp, fontWeight = FontWeight.Medium)

                Spacer(modifier = Modifier.height(12.dp))

                Text("প্রশ্নাবলী:", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = StudyPrimary)
                Text("ক. লম্বের দৈর্ঘ্য নির্ণয় করো। (২)", fontSize = 13.sp)
                Text("খ. sin θ এবং cos θ এর মান বের করো। (৪)", fontSize = 13.sp)
                Text("গ. প্রমাণ করো যে, sin²θ + cos²θ = 1। (৪)", fontSize = 13.sp)
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        // Answer Writing Area
        OutlinedTextField(
            value = answerText,
            onValueChange = { answerText = it },
            placeholder = { Text("এখানে আপনার উত্তর বা সমাধান লিখুন...", fontSize = 13.sp) },
            modifier = Modifier
                .fillMaxWidth()
                .height(140.dp),
            shape = RoundedCornerShape(16.dp)
        )

        Spacer(modifier = Modifier.height(12.dp))

        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            OutlinedButton(
                onClick = {},
                modifier = Modifier.weight(1f),
                shape = RoundedCornerShape(14.dp)
            ) {
                Icon(Icons.Default.CameraAlt, contentDescription = null, modifier = Modifier.size(16.dp))
                Spacer(modifier = Modifier.width(6.dp))
                Text("খাতার ছবি আপলোড", fontSize = 12.sp)
            }

            Button(
                onClick = { isEvaluated = true },
                modifier = Modifier.weight(1f),
                colors = ButtonDefaults.buttonColors(containerColor = StudyPrimary),
                shape = RoundedCornerShape(14.dp)
            ) {
                Text("AI মূ্য্যায়ন করুন", fontSize = 12.sp, fontWeight = FontWeight.Bold)
            }
        }

        if (isEvaluated) {
            Spacer(modifier = Modifier.height(20.dp))

            // Evaluation Result Box
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(20.dp),
                colors = CardDefaults.cardColors(containerColor = StudyAccentGreen.copy(alpha = 0.08f)),
                border = BorderStroke(1.5.dp, StudyAccentGreen)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("🤖 AI মূল্যায়ন ফলাফল", fontWeight = FontWeight.Bold, fontSize = 15.sp, color = StudyAccentGreen)
                        Text("৯ / ১০", fontWeight = FontWeight.Bold, fontSize = 18.sp, color = StudyAccentGreen)
                    }

                    Spacer(modifier = Modifier.height(8.dp))

                    Text("• ক (২/২): সঠিক পলিগোন ব্যবহার করেছেন।", fontSize = 12.sp)
                    Text("• খ (৪/৪): অনুপাত সঠিকভাবে গণনা করা হয়েছে।", fontSize = 12.sp)
                    Text("• গ (৩/৪): ধাপটি আরও স্পষ্ট হওয়া প্রয়োজন।", fontSize = 12.sp)

                    Spacer(modifier = Modifier.height(12.dp))

                    Button(
                        onClick = onFinishEvaluation,
                        modifier = Modifier.fillMaxWidth(),
                        colors = ButtonDefaults.buttonColors(containerColor = StudyAccentGreen),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Text("ফলাফল বিস্তারিত দেখুন ➔", fontSize = 13.sp, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
    }
}

// ==========================================
// 7. RESULT SCREEN
// ==========================================
@Composable
private fun ResultScreen(
    onReviewAnswers: () -> Unit,
    onRetry: () -> Unit,
    onContinueLearning: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp)
    ) {
        Text("টেস্ট ফলাফল 🏆", fontSize = 22.sp, fontWeight = FontWeight.Bold)
        Text("সাবমিট করা হয়েছে: ১২ মে, ২০২৪", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)

        Spacer(modifier = Modifier.height(16.dp))

        // Score Card
        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(24.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            elevation = CardDefaults.cardElevation(defaultElevation = 4.dp)
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(20.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text("সামগ্রিক স্কোর", fontSize = 13.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Text("৮৬ / ১০০", fontSize = 36.sp, fontWeight = FontWeight.Bold, color = StudyPrimary)
                Text("ভালো হয়েছে! চালিয়ে যাও 🚀", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = StudyAccentGreen)

                Spacer(modifier = Modifier.height(16.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceAround
                ) {
                    ResultStatChip("সঠিক", "৮৬", StudyAccentGreen)
                    ResultStatChip("ভুল", "১৪", Color.Red)
                    ResultStatChip("স্কোর", "৮৬%", StudyPrimary)
                    ResultStatChip("সময়", "২:৩৫:২০", Color(0xFFD97706))
                }
            }
        }

        Spacer(modifier = Modifier.height(20.dp))

        // Action Buttons
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            OutlinedButton(
                onClick = onReviewAnswers,
                modifier = Modifier.weight(1f).height(48.dp),
                shape = RoundedCornerShape(16.dp)
            ) {
                Text("উত্তর রিভিউ 🔍", fontSize = 13.sp, fontWeight = FontWeight.Bold)
            }

            Button(
                onClick = onRetry,
                modifier = Modifier.weight(1f).height(48.dp),
                colors = ButtonDefaults.buttonColors(containerColor = StudyPrimary),
                shape = RoundedCornerShape(16.dp)
            ) {
                Text("পুনঃচেষ্টা 🔄", fontSize = 13.sp, fontWeight = FontWeight.Bold)
            }
        }

        Spacer(modifier = Modifier.height(12.dp))

        Button(
            onClick = onContinueLearning,
            modifier = Modifier.fillMaxWidth().height(50.dp),
            colors = ButtonDefaults.buttonColors(containerColor = StudyAccentGreen),
            shape = RoundedCornerShape(16.dp)
        ) {
            Text("শিক্ষা চালিয়ে যান ➔", fontSize = 14.sp, fontWeight = FontWeight.Bold)
        }
    }
}

@Composable
private fun ResultStatChip(label: String, value: String, color: Color) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text(value, fontSize = 16.sp, fontWeight = FontWeight.Bold, color = color)
        Text(label, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

// ==========================================
// 8. REVIEW ANSWERS
// ==========================================
@Composable
private fun ReviewAnswersScreen(
    onBack: () -> Unit,
    onViewExplanation: () -> Unit
) {
    val sampleReviews = listOf(
        Triple("১. (x+3)(x-3) = x²-9 সূত্রটির নাম কী?", "আপনার উত্তর: B (সঠিক)", true),
        Triple("২. sin 90° এর মান কত?", "আপনার উত্তর: C (ভুল | সঠিক: A = 1)", false),
        Triple("৩. বাস্তব সংখ্যার সেটকে কীভাবে নির্দেশ করা হয়?", "আপনার উত্তর: D (সঠিক)", true)
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(onClick = onBack) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
            }
            Text("উত্তর রিভিউ 🔍", fontSize = 18.sp, fontWeight = FontWeight.Bold)
        }

        Spacer(modifier = Modifier.height(12.dp))

        LazyColumn(
            modifier = Modifier.weight(1f),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            items(sampleReviews) { (question, userAns, isCorrect) ->
                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable { onViewExplanation() },
                    shape = RoundedCornerShape(16.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(question, fontWeight = FontWeight.Bold, fontSize = 13.sp, modifier = Modifier.weight(1f))
                            Icon(
                                imageVector = if (isCorrect) Icons.Default.CheckCircle else Icons.Default.Cancel,
                                contentDescription = null,
                                tint = if (isCorrect) StudyAccentGreen else Color.Red
                            )
                        }

                        Spacer(modifier = Modifier.height(6.dp))

                        Text(userAns, fontSize = 12.sp, color = if (isCorrect) StudyAccentGreen else Color.Red)
                        Spacer(modifier = Modifier.height(4.dp))
                        Text("ব্যাখ্যা দেখতে ট্যাপ করুন ➔", fontSize = 11.sp, color = StudyPrimary, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
    }
}

// ==========================================
// 9. PERFORMANCE DASHBOARD
// ==========================================
@Composable
private fun PerformanceDashboardScreen(
    onBack: () -> Unit,
    onPracticeWeak: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(onClick = onBack) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
            }
            Text("আমার পারফর্ম্যান্স 📊", fontSize = 18.sp, fontWeight = FontWeight.Bold)
        }

        Spacer(modifier = Modifier.height(16.dp))

        // Circular Progress Ring Card
        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(22.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
        ) {
            Row(
                modifier = Modifier.padding(20.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier
                        .size(90.dp)
                        .clip(CircleShape)
                        .background(StudyPrimary.copy(alpha = 0.12f)),
                    contentAlignment = Alignment.Center
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text("৭২%", fontSize = 22.sp, fontWeight = FontWeight.Bold, color = StudyPrimary)
                        Text("সঠিক উত্তর", fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }

                Spacer(modifier = Modifier.width(18.dp))

                Column {
                    Text("মোট প্রশ্ন: ১২০ টি", fontWeight = FontWeight.Bold, fontSize = 14.sp)
                    Text("সঠিক: ৮৬ টি", fontSize = 12.sp, color = StudyAccentGreen)
                    Text("ভুল: ৩৪ টি", fontSize = 12.sp, color = Color.Red)
                }
            }
        }

        Spacer(modifier = Modifier.height(20.dp))

        // Subject Breakdown
        Text("বিষয়ভিত্তিক পারফর্ম্যান্স", fontSize = 15.sp, fontWeight = FontWeight.Bold)
        Spacer(modifier = Modifier.height(10.dp))

        val subjectsProg = listOf(
            "গণিত" to 0.72f,
            "বাংলা ১ম পত্র" to 0.66f,
            "ইংরেজি ১ম পত্র" to 0.80f,
            "বিজ্ঞান" to 0.75f,
            "বাংলাদেশ ও বিশ্বপরিচয়" to 0.60f
        )

        subjectsProg.forEach { (sub, prog) ->
            Column(modifier = Modifier.padding(vertical = 6.dp)) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(sub, fontSize = 13.sp, fontWeight = FontWeight.Medium)
                    Text("${(prog * 100).toInt()}%", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = StudyPrimary)
                }
                Spacer(modifier = Modifier.height(4.dp))
                LinearProgressIndicator(
                    progress = { prog },
                    modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(3.dp)),
                    color = StudyPrimary
                )
            }
        }

        Spacer(modifier = Modifier.height(20.dp))

        Button(
            onClick = onPracticeWeak,
            modifier = Modifier.fillMaxWidth().height(50.dp),
            colors = ButtonDefaults.buttonColors(containerColor = StudyPrimary),
            shape = RoundedCornerShape(16.dp)
        ) {
            Text("দুর্বল টপিক চিহ্নিত করুন 🎯", fontSize = 14.sp, fontWeight = FontWeight.Bold)
        }
    }
}

// ==========================================
// 10. WEAK TOPICS
// ==========================================
@Composable
private fun WeakTopicsScreen(
    onBack: () -> Unit,
    onStartTargetedPractice: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(onClick = onBack) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
            }
            Text("দুর্বল টপিকসমূহ 🎯", fontSize = 18.sp, fontWeight = FontWeight.Bold)
        }

        Spacer(modifier = Modifier.height(14.dp))

        val weakList = listOf(
            Triple("ত্রিকোণমিতিক অনুপাত", "সঠিকতা: ৩০%", "কঠিন"),
            Triple("একচলক বিশিষ্ট সমীকরণ", "সঠিকতা: ৪০%", "মাঝারি"),
            Triple("বহুপদী ও বহুপদী রাশি", "সঠিকতা: ২০%", "কঠিন")
        )

        LazyColumn(
            modifier = Modifier.weight(1f),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            items(weakList) { (topic, acc, diff) ->
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(18.dp),
                    colors = CardDefaults.cardColors(containerColor = Color(0xFFFFF5F5)),
                    border = BorderStroke(1.dp, Color.Red.copy(alpha = 0.3f))
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(topic, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                            Text(diff, fontSize = 11.sp, color = Color.Red, fontWeight = FontWeight.Bold)
                        }
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(acc, fontSize = 12.sp, color = Color.Red)
                        Text("কারণ: সূত্রের প্রয়োগ ও হিসাবের ধাপে ভুল হচ্ছে।", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(12.dp))

        Button(
            onClick = onStartTargetedPractice,
            modifier = Modifier.fillMaxWidth().height(50.dp),
            colors = ButtonDefaults.buttonColors(containerColor = StudyPrimary),
            shape = RoundedCornerShape(16.dp)
        ) {
            Text("দুর্বল টপিক প্র্যাকটিস শুরু করুন ➔", fontSize = 14.sp, fontWeight = FontWeight.Bold)
        }
    }
}

// ==========================================
// 11. MOCK TEST SETUP
// ==========================================
@Composable
private fun MockTestSetupScreen(
    onBack: () -> Unit,
    onStartTest: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(onClick = onBack) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
            }
            Text("মক টেস্ট ⏱️", fontSize = 18.sp, fontWeight = FontWeight.Bold)
        }

        Spacer(modifier = Modifier.height(16.dp))

        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(20.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
        ) {
            Column(modifier = Modifier.padding(18.dp)) {
                Text("এসএসসি গণিত মক টেস্ট ০১", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = StudyPrimary)
                Text("পূর্ণমান: ১০০ | সময়: ৩ ঘণ্টা", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)

                Spacer(modifier = Modifier.height(12.dp))

                Text("• মোট প্রশ্ন: ১০০ (MCQ: ৮০, CQ: ২০)", fontSize = 12.sp)
                Text("• নেগেটিভ মার্কিং: নেই", fontSize = 12.sp)
                Text("• সময় শেষ হওয়ার আগে টেস্ট সাবমিট করতে পারবেন", fontSize = 12.sp)
            }
        }

        Spacer(modifier = Modifier.height(24.dp))

        Button(
            onClick = onStartTest,
            modifier = Modifier.fillMaxWidth().height(52.dp),
            colors = ButtonDefaults.buttonColors(containerColor = StudyPrimary),
            shape = RoundedCornerShape(16.dp)
        ) {
            Text("টেস্ট শুরু করুন 🚀", fontSize = 15.sp, fontWeight = FontWeight.Bold)
        }
    }
}

// ==========================================
// 12. MOCK TEST RESULT
// ==========================================
@Composable
private fun MockTestResultScreen(
    onBack: () -> Unit,
    onRetry: () -> Unit,
    onReview: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp)
    ) {
        Text("মক টেস্ট ফলাফল 🥇", fontSize = 22.sp, fontWeight = FontWeight.Bold)
        Text("আপনার ব্যক্তিগত র‍্যাংক: শীর্ষ ৮% শিক্ষার্থী!", fontSize = 12.sp, color = StudyAccentGreen, fontWeight = FontWeight.Bold)

        Spacer(modifier = Modifier.height(16.dp))

        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(20.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
        ) {
            Column(modifier = Modifier.padding(18.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Text("৮৬ / ১০০", fontSize = 34.sp, fontWeight = FontWeight.Bold, color = StudyPrimary)
                Text("পাস মার্কস অর্জিত! চমৎকার পারফর্ম্যান্স!", fontSize = 12.sp, color = StudyAccentGreen)
            }
        }

        Spacer(modifier = Modifier.height(20.dp))

        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            OutlinedButton(onClick = onReview, modifier = Modifier.weight(1f).height(48.dp), shape = RoundedCornerShape(16.dp)) {
                Text("উত্তর রিভিউ", fontSize = 13.sp)
            }
            Button(onClick = onRetry, modifier = Modifier.weight(1f).height(48.dp), colors = ButtonDefaults.buttonColors(containerColor = StudyPrimary), shape = RoundedCornerShape(16.dp)) {
                Text("নতুন টেস্ট", fontSize = 13.sp, fontWeight = FontWeight.Bold)
            }
        }
    }
}

// ==========================================
// 13. PRACTICE HISTORY
// ==========================================
@Composable
private fun PracticeHistoryScreen(
    onBack: () -> Unit,
    onReviewAttempt: () -> Unit
) {
    val historyItems = listOf(
        Triple("১২ মে, ২০২৪", "এসএসসি গণিত মক টেস্ট ০১", "৮৬ / ১০০ (৮৬%)"),
        Triple("১০ মে, ২০২৪", "বীজগণিতীয় রাশি MCQ", "১৫ / ২০ (৭৫%)"),
        Triple("০৮ মে, ২০২৪", "ত্রিকোণমিতি প্র্যাকটিস", "১২ / ২০ (৬০%)")
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(onClick = onBack) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
            }
            Text("প্র্যাকটিস ইতিহাস 📜", fontSize = 18.sp, fontWeight = FontWeight.Bold)
        }

        Spacer(modifier = Modifier.height(14.dp))

        LazyColumn(
            modifier = Modifier.weight(1f),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            items(historyItems) { (date, test, score) ->
                Card(
                    modifier = Modifier.fillMaxWidth().clickable { onReviewAttempt() },
                    shape = RoundedCornerShape(16.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                ) {
                    Row(
                        modifier = Modifier.padding(16.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column {
                            Text(test, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                            Text(date, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                        Text(score, fontWeight = FontWeight.Bold, fontSize = 13.sp, color = StudyPrimary)
                    }
                }
            }
        }
    }
}

// ==========================================
// 14. PRACTICE SETTINGS
// ==========================================
@Composable
private fun PracticeSettingsScreen(
    onBack: () -> Unit,
    onSave: () -> Unit
) {
    var isNegativeMarking by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(onClick = onBack) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
            }
            Text("প্র্যাকটিস সেটিংস 🛠️", fontSize = 18.sp, fontWeight = FontWeight.Bold)
        }

        Spacer(modifier = Modifier.height(16.dp))

        Text("প্রশ্ন সেট নির্বাচন", fontSize = 14.sp, fontWeight = FontWeight.Bold)
        Spacer(modifier = Modifier.height(8.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            listOf("সহজ", "মাঝারি", "কঠিন").forEach { diff ->
                FilterChip(selected = diff == "মাঝারি", onClick = {}, label = { Text(diff, fontSize = 12.sp) })
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text("নেগেটিভ মার্কিং চালু রাখুন", fontSize = 13.sp, fontWeight = FontWeight.Medium)
            Switch(checked = isNegativeMarking, onCheckedChange = { isNegativeMarking = it })
        }

        Spacer(modifier = Modifier.height(30.dp))

        Button(
            onClick = onSave,
            modifier = Modifier.fillMaxWidth().height(50.dp),
            colors = ButtonDefaults.buttonColors(containerColor = StudyPrimary),
            shape = RoundedCornerShape(16.dp)
        ) {
            Text("সেভ এবং শুরু করুন", fontSize = 14.sp, fontWeight = FontWeight.Bold)
        }
    }
}
