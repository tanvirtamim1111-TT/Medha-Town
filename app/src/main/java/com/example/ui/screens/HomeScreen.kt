package com.example.ui.screens

import androidx.compose.animation.*
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ui.theme.StudyAccentGreen
import com.example.ui.theme.StudyAccentOrange
import com.example.ui.theme.StudyAccentYellow
import com.example.ui.theme.StudyPrimary
import com.example.viewmodel.ActiveScreen

@Composable
fun HomeScreen(
    onNavigate: (ActiveScreen) -> Unit,
    onToggleDarkMode: () -> Unit,
    isDarkMode: Boolean,
    studentName: String = "অনিক",
    selectedGrade: String = "১১-১২ শ্রেণী (এইচএসসি)",
    onSwitchGrade: (String) -> Unit = {}
) {
    var searchQuery by remember { mutableStateOf("") }
    var isSearchExpanded by remember { mutableStateOf(false) }
    var showGradeDialog by remember { mutableStateOf(false) }

    val availableGrades = listOf(
        "Class 11-12 (HSC)",
        "Class 9-10 (SSC)",
        "University Admission",
        "Class 6-8 (School)"
    )

    if (showGradeDialog) {
        AlertDialog(
            onDismissRequest = { showGradeDialog = false },
            title = { Text("Select Class / Grade 🎓", fontSize = 16.sp, fontWeight = FontWeight.Bold) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    availableGrades.forEach { grade ->
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = if (grade == selectedGrade) StudyPrimary.copy(alpha = 0.15f) else MaterialTheme.colorScheme.surfaceVariant,
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable {
                                    onSwitchGrade(grade)
                                    showGradeDialog = false
                                }
                        ) {
                            Row(
                                modifier = Modifier.padding(12.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = if (grade == selectedGrade) "🔘 " else "⚪ ",
                                    fontSize = 14.sp
                                )
                                Text(
                                    text = grade,
                                    fontSize = 14.sp,
                                    fontWeight = if (grade == selectedGrade) FontWeight.Bold else FontWeight.Normal,
                                    color = if (grade == selectedGrade) StudyPrimary else MaterialTheme.colorScheme.onSurface
                                )
                            }
                        }
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = { showGradeDialog = false }) {
                    Text("Close", color = StudyPrimary)
                }
            }
        )
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 18.dp, vertical = 12.dp)
    ) {
        // -------------------------------------------------------------
        // 1. TOP HEADER WITH PROFILE & NOTIFICATIONS
        // -------------------------------------------------------------
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(top = 8.dp, bottom = 12.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.clickable { onNavigate(ActiveScreen.PROFILE) }
            ) {
                // Profile Photo Avatar
                Box(
                    modifier = Modifier
                        .size(46.dp)
                        .clip(CircleShape)
                        .background(StudyPrimary.copy(alpha = 0.15f))
                        .border(1.5.dp, StudyPrimary, CircleShape),
                    contentAlignment = Alignment.Center
                ) {
                    Text(text = "🧑‍🎓", fontSize = 26.sp)
                }

                Spacer(modifier = Modifier.width(12.dp))

                Column {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            text = "Hello, ${if (studentName.isBlank()) "Anik" else studentName} 👋",
                            fontSize = 18.sp,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onBackground
                        )
                    }
                    Text(
                        text = "Let's learn something new today!",
                        fontSize = 12.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }

            // Top Action Buttons (Notification & Search)
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                // Notification Button with Badge
                IconButton(
                    onClick = { },
                    modifier = Modifier
                        .size(40.dp)
                        .clip(CircleShape)
                        .background(MaterialTheme.colorScheme.surface)
                        .border(1.dp, MaterialTheme.colorScheme.outlineVariant, CircleShape)
                ) {
                    BadgedBox(
                        badge = {
                            Box(
                                modifier = Modifier
                                    .size(8.dp)
                                    .clip(CircleShape)
                                    .background(Color(0xFF6C5CE7))
                            )
                        }
                    ) {
                        Icon(
                            imageVector = Icons.Default.NotificationsNone,
                            contentDescription = "Notifications",
                            tint = MaterialTheme.colorScheme.onSurface,
                            modifier = Modifier.size(20.dp)
                        )
                    }
                }

                // Search Icon Button
                IconButton(
                    onClick = { isSearchExpanded = !isSearchExpanded },
                    modifier = Modifier
                        .size(40.dp)
                        .clip(CircleShape)
                        .background(MaterialTheme.colorScheme.surface)
                        .border(1.dp, MaterialTheme.colorScheme.outlineVariant, CircleShape)
                ) {
                    Icon(
                        imageVector = Icons.Default.Search,
                        contentDescription = "Search",
                        tint = MaterialTheme.colorScheme.onSurface,
                        modifier = Modifier.size(20.dp)
                    )
                }
            }
        }

        // Expandable Search Bar
        AnimatedVisibility(visible = isSearchExpanded) {
            Column {
                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = { searchQuery = it },
                    placeholder = { Text("Search subjects, notes or AI...", fontSize = 13.sp) },
                    leadingIcon = { Icon(Icons.Default.Search, contentDescription = null, tint = StudyPrimary) },
                    trailingIcon = {
                        if (searchQuery.isNotEmpty()) {
                            IconButton(onClick = { searchQuery = "" }) {
                                Icon(Icons.Default.Close, contentDescription = "Clear")
                            }
                        }
                    },
                    shape = RoundedCornerShape(16.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = MaterialTheme.colorScheme.surface,
                        unfocusedContainerColor = MaterialTheme.colorScheme.surface,
                        focusedBorderColor = StudyPrimary,
                        unfocusedBorderColor = MaterialTheme.colorScheme.outlineVariant
                    ),
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(bottom = 12.dp)
                )
            }
        }

        Spacer(modifier = Modifier.height(6.dp))

        // -------------------------------------------------------------
        // 2. LARGE AI TUTOR HERO BANNER ("Medha AI ✨")
        // -------------------------------------------------------------
        Surface(
            shape = RoundedCornerShape(26.dp),
            color = Color(0xFFF0EFFF),
            shadowElevation = 2.dp,
            modifier = Modifier.fillMaxWidth()
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(
                        Brush.linearGradient(
                            colors = listOf(
                                Color(0xFFEFF2FF),
                                Color(0xFFF5EEFF),
                                Color(0xFFEBEBFF)
                            )
                        )
                    )
                    .padding(20.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    // Left Text & CTA
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Your AI Study Companion",
                            fontSize = 13.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = Color(0xFF4C4DDC)
                        )

                        Spacer(modifier = Modifier.height(4.dp))

                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text(
                                text = "Medha AI",
                                fontSize = 24.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF1E1E2D)
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(
                                text = "✨",
                                fontSize = 20.sp
                            )
                        }

                        Spacer(modifier = Modifier.height(6.dp))

                        Text(
                            text = "Ask any question, get study help, and boost your knowledge.",
                            fontSize = 12.sp,
                            color = Color(0xFF5A5B75),
                            lineHeight = 17.sp
                        )

                        Spacer(modifier = Modifier.height(16.dp))

                        Button(
                            onClick = { onNavigate(ActiveScreen.AI_TUTOR_CHAT) },
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF4C4DDC)),
                            shape = RoundedCornerShape(16.dp),
                            contentPadding = PaddingValues(horizontal = 16.dp, vertical = 10.dp)
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Text(
                                    text = "Chat with AI Tutor",
                                    fontSize = 13.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color.White
                                )
                                Spacer(modifier = Modifier.width(6.dp))
                                Icon(
                                    imageVector = Icons.AutoMirrored.Filled.ArrowForward,
                                    contentDescription = null,
                                    tint = Color.White,
                                    modifier = Modifier.size(16.dp)
                                )
                            }
                        }
                    }

                    Spacer(modifier = Modifier.width(10.dp))

                    // Right 3D Robot Mascot Graphic Illustration
                    Box(
                        modifier = Modifier
                            .size(120.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        // Floating Speech Bubble
                        Surface(
                            shape = RoundedCornerShape(10.dp),
                            color = Color(0xFF4C4DDC),
                            modifier = Modifier
                                .align(Alignment.TopEnd)
                                .offset(x = (-4).dp, y = (4).dp)
                        ) {
                            Text(
                                text = "💬",
                                fontSize = 12.sp,
                                modifier = Modifier.padding(horizontal = 6.dp, vertical = 4.dp)
                            )
                        }

                        // Floating Lightbulb
                        Surface(
                            shape = CircleShape,
                            color = Color(0xFF00D294),
                            modifier = Modifier
                                .align(Alignment.CenterStart)
                                .offset(x = (0).dp, y = (10).dp)
                        ) {
                            Text(
                                text = "💡",
                                fontSize = 12.sp,
                                modifier = Modifier.padding(5.dp)
                            )
                        }

                        // Floating Sigma/Math
                        Surface(
                            shape = RoundedCornerShape(8.dp),
                            color = Color(0xFFFFB800),
                            modifier = Modifier
                                .align(Alignment.BottomEnd)
                                .offset(x = (-4).dp, y = (-8).dp)
                        ) {
                            Text(
                                text = "∑",
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color.White,
                                modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                            )
                        }

                        // Robot Body Card
                        Surface(
                            shape = RoundedCornerShape(24.dp),
                            color = Color.White,
                            shadowElevation = 4.dp,
                            modifier = Modifier.size(90.dp)
                        ) {
                            Column(
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.Center,
                                modifier = Modifier.padding(8.dp)
                            ) {
                                // Robot Face Display
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(44.dp)
                                        .clip(RoundedCornerShape(14.dp))
                                        .background(Color(0xFF101828)),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text(
                                        text = "◠‿◠",
                                        fontSize = 20.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = Color(0xFF00E6CA)
                                    )
                                }
                                Spacer(modifier = Modifier.height(6.dp))
                                Text(text = "📖🤖", fontSize = 18.sp)
                            }
                        }
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(18.dp))

        // -------------------------------------------------------------
        // 3. TODAY'S STUDY PROGRESS STATS (4 CARDS GRID)
        // -------------------------------------------------------------
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            // Card 1: Daily Goal
            StatCard(
                icon = "🎯",
                title = "Today's Goal",
                value = "4 / 6 Topics",
                progress = 0.67f,
                accentColor = StudyAccentGreen,
                modifier = Modifier.weight(1f)
            )

            // Card 2: Streak
            StatCard(
                icon = "🔥",
                title = "Streak",
                value = "12 Days",
                subtitle = "Going great! 🔥",
                accentColor = StudyAccentOrange,
                modifier = Modifier.weight(1f)
            )
        }

        Spacer(modifier = Modifier.height(10.dp))

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            // Card 3: Total Study Time
            StatCard(
                icon = "⏱️",
                title = "Total Study Time",
                value = "3h 45m",
                subtitle = "Today",
                accentColor = StudyAccentYellow,
                modifier = Modifier.weight(1f)
            )

            // Card 4: Total Points
            StatCard(
                icon = "📈",
                title = "Total Points",
                value = "2,450",
                subtitle = "Level 8 ⭐️",
                accentColor = StudyPrimary,
                modifier = Modifier.weight(1f)
            )
        }

        Spacer(modifier = Modifier.height(20.dp))

        // -------------------------------------------------------------
        // 4. CONTINUE LEARNING & TODAY'S SCHEDULE
        // -------------------------------------------------------------
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            // Left Card: Continue Learning Card
            Surface(
                shape = RoundedCornerShape(22.dp),
                color = Color(0xFFF7F8FF),
                border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFE4E7FF)),
                modifier = Modifier.weight(1.1f)
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text(
                        text = "Continue Learning",
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onSurface
                    )

                    Spacer(modifier = Modifier.height(10.dp))

                    Row(verticalAlignment = Alignment.CenterVertically) {
                        // Thumbnail Book Cover
                        Box(
                            modifier = Modifier
                                .size(44.dp)
                                .clip(RoundedCornerShape(10.dp))
                                .background(StudyPrimary.copy(alpha = 0.15f)),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(text = "📕", fontSize = 24.sp)
                        }

                        Spacer(modifier = Modifier.width(10.dp))

                        Column {
                            Text(
                                text = "Physics 1st Paper",
                                fontSize = 13.sp,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.onSurface,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                            Text(
                                text = "Chapter 3: Motion",
                                fontSize = 11.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        LinearProgressIndicator(
                            progress = { 0.65f },
                            modifier = Modifier
                                .weight(1f)
                                .height(6.dp)
                                .clip(RoundedCornerShape(3.dp)),
                            color = StudyAccentGreen,
                            trackColor = MaterialTheme.colorScheme.surfaceVariant
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = "65%",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            color = StudyAccentGreen
                        )
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Button(
                            onClick = { onNavigate(ActiveScreen.COURSES) },
                            colors = ButtonDefaults.buttonColors(containerColor = StudyPrimary),
                            shape = RoundedCornerShape(12.dp),
                            contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp)
                        ) {
                            Text(
                                text = "Continue",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color.White
                            )
                        }

                        Box(
                            modifier = Modifier
                                .size(32.dp)
                                .clip(CircleShape)
                                .background(StudyPrimary.copy(alpha = 0.1f))
                                .clickable { onNavigate(ActiveScreen.COURSES) },
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = Icons.Default.PlayArrow,
                                contentDescription = "Play",
                                tint = StudyPrimary,
                                modifier = Modifier.size(18.dp)
                            )
                        }
                    }
                }
            }

            // Right Card: Today's Schedule
            Surface(
                shape = RoundedCornerShape(22.dp),
                color = MaterialTheme.colorScheme.surface,
                border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                modifier = Modifier.weight(1f)
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(
                                imageVector = Icons.Default.CalendarToday,
                                contentDescription = "Schedule",
                                tint = StudyPrimary,
                                modifier = Modifier.size(16.dp)
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(
                                text = "Today's Schedule",
                                fontSize = 13.sp,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    ScheduleItem(time = "10:00 AM", subject = "Physics 1st Paper", dotColor = StudyAccentGreen)
                    Spacer(modifier = Modifier.height(8.dp))
                    ScheduleItem(time = "12:00 PM", subject = "Chemistry 1st Paper", dotColor = StudyPrimary)
                    Spacer(modifier = Modifier.height(8.dp))
                    ScheduleItem(time = "03:00 PM", subject = "Higher Math", dotColor = Color(0xFF6C5CE7))
                }
            }
        }

        Spacer(modifier = Modifier.height(24.dp))

        // -------------------------------------------------------------
        // 5. QUICK ACCESS TOOLS GRID
        // -------------------------------------------------------------
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "Quick Access",
                fontSize = 17.sp,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.onBackground
            )

            TextButton(onClick = { onNavigate(ActiveScreen.COURSES) }) {
                Text(
                    text = "See All Tools ➔",
                    fontSize = 12.sp,
                    color = StudyPrimary,
                    fontWeight = FontWeight.Bold
                )
            }
        }

        Spacer(modifier = Modifier.height(10.dp))

        // Row 1 of Quick Tools
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            QuickToolPill(
                title = "AI Tutor",
                iconText = "🤖",
                bgColor = Color(0xFFEEF2FF),
                onClick = { onNavigate(ActiveScreen.AI_TUTOR_CHAT) }
            )
            QuickToolPill(
                title = "Smart Notes",
                iconText = "📝",
                bgColor = Color(0xFFECFDF5),
                onClick = { onNavigate(ActiveScreen.NOTES) }
            )
            QuickToolPill(
                title = "PDF Chat",
                iconText = "📄",
                bgColor = Color(0xFFFEF2F2),
                onClick = { onNavigate(ActiveScreen.NOTES) }
            )
            QuickToolPill(
                title = "Camera OCR",
                iconText = "📷",
                bgColor = Color(0xFFF0F9FF),
                onClick = { onNavigate(ActiveScreen.CAMERA_SCAN) }
            )
            QuickToolPill(
                title = "MCQ Practice",
                iconText = "☑️",
                bgColor = Color(0xFFF3E8FF),
                onClick = { onNavigate(ActiveScreen.MCQ_PRACTICE) }
            )
        }

        Spacer(modifier = Modifier.height(12.dp))

        // Row 2 of Quick Tools
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            QuickToolPill(
                title = "Flashcards",
                iconText = "🎴",
                bgColor = Color(0xFFFFFBEB),
                onClick = { onNavigate(ActiveScreen.FLASHCARDS) }
            )
            QuickToolPill(
                title = "Study Planner",
                iconText = "📅",
                bgColor = Color(0xFFEFF6FF),
                onClick = { onNavigate(ActiveScreen.STUDY_PLANNER) }
            )
            QuickToolPill(
                title = "Weak Topics",
                iconText = "🎯",
                bgColor = Color(0xFFFFF1F2),
                onClick = { onNavigate(ActiveScreen.PROGRESS) }
            )
            QuickToolPill(
                title = "Saved",
                iconText = "🔖",
                bgColor = Color(0xFFF0FDF4),
                onClick = { onNavigate(ActiveScreen.NOTES) }
            )
            QuickToolPill(
                title = "More",
                iconText = "🎛️",
                bgColor = Color(0xFFF8FAFC),
                onClick = { onNavigate(ActiveScreen.COURSES) }
            )
        }

        Spacer(modifier = Modifier.height(24.dp))

        // -------------------------------------------------------------
        // 6. MOTIVATIONAL CARD
        // -------------------------------------------------------------
        Surface(
            shape = RoundedCornerShape(20.dp),
            color = Color(0xFFFAF5FF),
            border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFF3E8FF)),
            modifier = Modifier.fillMaxWidth()
        ) {
            Row(
                modifier = Modifier.padding(16.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier
                        .size(46.dp)
                        .clip(CircleShape)
                        .background(Color(0xFFFEF08A)),
                    contentAlignment = Alignment.Center
                ) {
                    Text(text = "🏆", fontSize = 24.sp)
                }

                Spacer(modifier = Modifier.width(14.dp))

                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "Awesome! You are moving closer to your goal.",
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                    Spacer(modifier = Modifier.height(2.dp))
                    Text(
                        text = "Step by step every day leads to big achievements.",
                        fontSize = 11.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }

                Spacer(modifier = Modifier.width(8.dp))

                IconButton(
                    onClick = { onNavigate(ActiveScreen.PROGRESS) },
                    modifier = Modifier
                        .size(36.dp)
                        .clip(CircleShape)
                        .background(Color.White)
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.ArrowForward,
                        contentDescription = "Details",
                        tint = StudyPrimary,
                        modifier = Modifier.size(18.dp)
                    )
                }
            }
        }

        Spacer(modifier = Modifier.height(24.dp))

        // -------------------------------------------------------------
        // 7. SUBJECT PROGRESS CARDS
        // -------------------------------------------------------------
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "Recent Subjects",
                fontSize = 17.sp,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.onBackground
            )

            TextButton(onClick = { onNavigate(ActiveScreen.COURSES) }) {
                Text(
                    text = "See All ➔",
                    fontSize = 12.sp,
                    color = StudyPrimary,
                    fontWeight = FontWeight.Bold
                )
            }
        }

        Spacer(modifier = Modifier.height(10.dp))

        // Horizontal Carousel of Subjects
        LazyRow(
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            items(
                listOf(
                    SubjectProgressData("Physics 1st Paper", "12 topics left", 0.65f, "📘", Color(0xFFEEF2FF), StudyPrimary),
                    SubjectProgressData("Chemistry 1st Paper", "8 topics left", 0.40f, "🧪", Color(0xFFECFDF5), StudyAccentGreen),
                    SubjectProgressData("Higher Math", "15 topics left", 0.70f, "📐", Color(0xFFFFFBEB), StudyAccentOrange),
                    SubjectProgressData("English 1st Paper", "9 topics left", 0.30f, "📖", Color(0xFFF0F9FF), Color(0xFF0284C7))
                )
            ) { item ->
                Surface(
                    shape = RoundedCornerShape(20.dp),
                    color = item.bgColor,
                    border = androidx.compose.foundation.BorderStroke(1.dp, item.themeColor.copy(alpha = 0.2f)),
                    modifier = Modifier
                        .width(170.dp)
                        .clickable { onNavigate(ActiveScreen.COURSES) }
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Box(
                            modifier = Modifier
                                .size(36.dp)
                                .clip(CircleShape)
                                .background(Color.White),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(text = item.icon, fontSize = 18.sp)
                        }

                        Spacer(modifier = Modifier.height(10.dp))

                        Text(
                            text = item.name,
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onSurface,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )

                        Text(
                            text = item.topicsRemaining,
                            fontSize = 11.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )

                        Spacer(modifier = Modifier.height(12.dp))

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            LinearProgressIndicator(
                                progress = { item.progress },
                                modifier = Modifier
                                    .weight(1f)
                                    .height(5.dp)
                                    .clip(RoundedCornerShape(3.dp)),
                                color = item.themeColor,
                                trackColor = Color.White
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(
                                text = "${(item.progress * 100).toInt()}%",
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Bold,
                                color = item.themeColor
                            )
                        }
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(30.dp))
    }
}

// -------------------------------------------------------------
// HELPER COMPOSABLES FOR HOMESCREEN
// -------------------------------------------------------------

@Composable
private fun StatCard(
    icon: String,
    title: String,
    value: String,
    subtitle: String? = null,
    progress: Float? = null,
    accentColor: Color,
    modifier: Modifier = Modifier
) {
    Surface(
        shape = RoundedCornerShape(20.dp),
        color = MaterialTheme.colorScheme.surface,
        border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
        shadowElevation = 1.dp,
        modifier = modifier
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(text = icon, fontSize = 16.sp)
                Spacer(modifier = Modifier.width(6.dp))
                Text(
                    text = title,
                    fontSize = 12.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 1
                )
            }

            Spacer(modifier = Modifier.height(8.dp))

            Text(
                text = value,
                fontSize = 18.sp,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.onSurface
            )

            Spacer(modifier = Modifier.height(6.dp))

            if (progress != null) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    LinearProgressIndicator(
                        progress = { progress },
                        modifier = Modifier
                            .weight(1f)
                            .height(5.dp)
                            .clip(RoundedCornerShape(3.dp)),
                        color = accentColor,
                        trackColor = MaterialTheme.colorScheme.surfaceVariant
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(
                        text = "${(progress * 100).toInt()}%",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = accentColor
                    )
                }
            } else if (subtitle != null) {
                Text(
                    text = subtitle,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = accentColor
                )
            }
        }
    }
}

@Composable
private fun ScheduleItem(
    time: String,
    subject: String,
    dotColor: Color
) {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier.fillMaxWidth()
    ) {
        Box(
            modifier = Modifier
                .size(7.dp)
                .clip(CircleShape)
                .background(dotColor)
        )
        Spacer(modifier = Modifier.width(8.dp))
        Text(
            text = time,
            fontSize = 11.sp,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            modifier = Modifier.width(54.dp)
        )
        Text(
            text = subject,
            fontSize = 12.sp,
            fontWeight = FontWeight.Medium,
            color = MaterialTheme.colorScheme.onSurface,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
    }
}

@Composable
private fun QuickToolPill(
    title: String,
    iconText: String,
    bgColor: Color,
    onClick: () -> Unit
) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier
            .width(60.dp)
            .clickable { onClick() }
    ) {
        Box(
            modifier = Modifier
                .size(50.dp)
                .clip(RoundedCornerShape(16.dp))
                .background(bgColor),
            contentAlignment = Alignment.Center
        ) {
            Text(text = iconText, fontSize = 24.sp)
        }
        Spacer(modifier = Modifier.height(6.dp))
        Text(
            text = title,
            fontSize = 10.sp,
            fontWeight = FontWeight.Medium,
            color = MaterialTheme.colorScheme.onSurface,
            textAlign = TextAlign.Center,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
    }
}

private data class SubjectProgressData(
    val name: String,
    val topicsRemaining: String,
    val progress: Float,
    val icon: String,
    val bgColor: Color,
    val themeColor: Color
)
