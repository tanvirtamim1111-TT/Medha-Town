package com.example.ui.screens

import android.widget.Toast
import androidx.compose.animation.*
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.Send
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
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.R
import com.example.data.local.entities.ChatMessageEntity
import com.example.ui.theme.StudyAccentGreen
import com.example.ui.theme.StudyPrimary

enum class TutorMode {
    HOME, CHAT, EXPLAIN, QUIZ, SUMMARY
}

@Composable
fun AiTutorChatScreen(
    messages: List<ChatMessageEntity>,
    isAiLoading: Boolean,
    onSendMessage: (String) -> Unit,
    onBack: () -> Unit,
    onSaveNote: (String) -> Unit = {},
    selectedGrade: String = "Class 10 (NCTB)"
) {
    var activeMode by remember { mutableStateOf(TutorMode.HOME) }
    var showToolsSheet by remember { mutableStateOf(false) }
    var showSettingsSheet by remember { mutableStateOf(false) }
    var inputText by remember { mutableStateOf("") }
    val context = LocalContext.current

    // Voice & Attachment States
    var isListening by remember { mutableStateOf(false) }
    var isSpeaking by remember { mutableStateOf(false) }
    var attachedFileName by remember { mutableStateOf<String?>(null) }

    when (activeMode) {
        TutorMode.HOME -> {
            AiTutorHomeScreen(
                selectedGrade = selectedGrade,
                onStartNewChat = {
                    activeMode = TutorMode.CHAT
                },
                onOpenTool = { toolName ->
                    when (toolName) {
                        "AI Explain" -> activeMode = TutorMode.EXPLAIN
                        "AI Quiz" -> activeMode = TutorMode.QUIZ
                        "AI Summary" -> activeMode = TutorMode.SUMMARY
                        else -> {
                            activeMode = TutorMode.CHAT
                            onSendMessage("আমাকে $toolName সম্পর্কে বিস্তারিত সাহায্য করো।")
                        }
                    }
                },
                onOpenToolsSheet = { showToolsSheet = true },
                onOpenSettings = { showSettingsSheet = true },
                onBack = onBack
            )
        }
        TutorMode.CHAT -> {
            AiChatMainView(
                messages = messages,
                isAiLoading = isAiLoading,
                inputText = inputText,
                onInputTextChange = { inputText = it },
                onSendMessage = { query ->
                    onSendMessage(query)
                    inputText = ""
                },
                onBackToHome = { activeMode = TutorMode.HOME },
                onSaveNote = onSaveNote,
                onOpenToolsSheet = { showToolsSheet = true },
                onOpenSettings = { showSettingsSheet = true },
                attachedFileName = attachedFileName,
                onClearAttachment = { attachedFileName = null },
                onAttachFile = { type ->
                    attachedFileName = "নমুনা_$type.pdf"
                    Toast.makeText(context, "$type যুক্ত করা হয়েছে", Toast.LENGTH_SHORT).show()
                }
            )
        }
        TutorMode.EXPLAIN -> {
            AiExplainView(
                onBack = { activeMode = TutorMode.HOME },
                onOpenSettings = { showSettingsSheet = true }
            )
        }
        TutorMode.QUIZ -> {
            AiQuizView(
                onBack = { activeMode = TutorMode.HOME },
                onOpenSettings = { showSettingsSheet = true }
            )
        }
        TutorMode.SUMMARY -> {
            AiSummaryView(
                onBack = { activeMode = TutorMode.HOME },
                onOpenSettings = { showSettingsSheet = true }
            )
        }
    }

    // Modal Sheet for Learning Tools
    if (showToolsSheet) {
        LearningToolsModalSheet(
            onDismiss = { showToolsSheet = false },
            onSelectTool = { tool ->
                showToolsSheet = false
                when (tool) {
                    "AI Explain" -> activeMode = TutorMode.EXPLAIN
                    "AI Quiz" -> activeMode = TutorMode.QUIZ
                    "AI Summary" -> activeMode = TutorMode.SUMMARY
                    else -> {
                        activeMode = TutorMode.CHAT
                        onSendMessage("$tool ফিচারটি ব্যবহার করে সমাধান দাও।")
                    }
                }
            }
        )
    }

    // Modal Sheet for AI Settings & Preferences
    if (showSettingsSheet) {
        AiSettingsModalSheet(
            onDismiss = { showSettingsSheet = false }
        )
    }
}

// ==========================================
// 1. AI TUTOR HOME SCREEN
// ==========================================
@Composable
private fun AiTutorHomeScreen(
    selectedGrade: String,
    onStartNewChat: () -> Unit,
    onOpenTool: (String) -> Unit,
    onOpenToolsSheet: () -> Unit,
    onOpenSettings: () -> Unit,
    onBack: () -> Unit
) {
    val context = LocalContext.current

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .verticalScroll(rememberScrollState())
    ) {
        // Top Navigation Bar
        Surface(
            color = MaterialTheme.colorScheme.surface,
            shadowElevation = 2.dp
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 12.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Image(
                        painter = painterResource(id = R.drawable.medha_town_logo),
                        contentDescription = "Logo",
                        contentScale = ContentScale.Crop,
                        modifier = Modifier
                            .size(38.dp)
                            .clip(RoundedCornerShape(10.dp))
                    )
                    Spacer(modifier = Modifier.width(10.dp))
                    Column {
                        Text(
                            text = "Medha Tutor",
                            fontSize = 18.sp,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onBackground
                        )
                        Text(
                            text = "তোমার ব্যক্তিগত AI টিউটর",
                            fontSize = 11.sp,
                            color = StudyPrimary,
                            fontWeight = FontWeight.Medium
                        )
                    }
                }

                Row {
                    IconButton(onClick = onOpenSettings) {
                        Icon(Icons.Default.Settings, contentDescription = "Settings", tint = MaterialTheme.colorScheme.onSurface)
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(12.dp))

        // Hero Card: Personalized Greeting
        Card(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp),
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
                                StudyPrimary.copy(alpha = 0.08f),
                                StudyPrimary.copy(alpha = 0.18f)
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
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text(
                                text = "হ্যালো, অনিক 👋",
                                fontSize = 20.sp,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                        }
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = "আমি Medha Tutor, তোমার ২৪/৭ AI শিক্ষা বন্ধু!",
                            fontSize = 13.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Spacer(modifier = Modifier.height(14.dp))

                        Button(
                            onClick = onStartNewChat,
                            shape = RoundedCornerShape(14.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = StudyPrimary),
                            elevation = ButtonDefaults.buttonElevation(defaultElevation = 2.dp)
                        ) {
                            Icon(Icons.Default.Add, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("নতুন চ্যাট শুরু করুন ➔", fontSize = 13.sp, fontWeight = FontWeight.Bold)
                        }
                    }

                    // Avatar Mascot Icon
                    Box(
                        modifier = Modifier
                            .size(72.dp)
                            .clip(CircleShape)
                            .background(Brush.linearGradient(listOf(StudyPrimary, StudyAccentGreen))),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(text = "🤖", fontSize = 38.sp)
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(20.dp))

        // Quick Actions / What AI Can Do Section
        Text(
            text = "তুমি যা করতে পারো ✨",
            fontSize = 16.sp,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.onBackground,
            modifier = Modifier.padding(horizontal = 16.dp)
        )

        Spacer(modifier = Modifier.height(10.dp))

        val toolCards = listOf(
            Triple("যেকোনো প্রশ্নের উত্তর", "💡", "AI Explain"),
            Triple("সমস্যা সমাধান", "📐", "Solve Math"),
            Triple("ব্যাখ্যা বুঝে নাও", "🔍", "AI Explain"),
            Triple("নোটস তৈরি করো", "📝", "AI Summary"),
            Triple("সারসংক্ষেপ তৈরি", "📑", "AI Summary"),
            Triple("কুইজ তৈরি করো", "🎯", "AI Quiz"),
            Triple("অনুবাদ করো", "🌐", "Translate"),
            Triple("আরও টুলস", "⚙️", "MORE")
        )

        Column(
            modifier = Modifier.padding(horizontal = 16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            for (i in toolCards.indices step 2) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    val card1 = toolCards[i]
                    val card2 = if (i + 1 < toolCards.size) toolCards[i + 1] else null

                    QuickToolGridCard(
                        title = card1.first,
                        icon = card1.second,
                        modifier = Modifier.weight(1f),
                        onClick = {
                            if (card1.third == "MORE") onOpenToolsSheet() else onOpenTool(card1.third)
                        }
                    )

                    if (card2 != null) {
                        QuickToolGridCard(
                            title = card2.first,
                            icon = card2.second,
                            modifier = Modifier.weight(1f),
                            onClick = {
                                if (card2.third == "MORE") onOpenToolsSheet() else onOpenTool(card2.third)
                            }
                        )
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(24.dp))

        // Recent Chats Section
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "সাম্প্রতিক চ্যাট 🕒",
                fontSize = 16.sp,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.onBackground
            )
            Text(
                text = "সব দেখুন ➔",
                fontSize = 12.sp,
                fontWeight = FontWeight.Bold,
                color = StudyPrimary,
                modifier = Modifier.clickable { onStartNewChat() }
            )
        }

        Spacer(modifier = Modifier.height(10.dp))

        val recentChats = listOf(
            Triple("গণিত: সমীকরণ সমাধান", "২ মিনিট আগে", "📐"),
            Triple("বাংলা কবিতা: বিদ্রোহী - কাজী নজরুল ইসলাম", "১ ঘণ্টা আগে", "📖"),
            Triple("জীববিজ্ঞান: কোষ কী ও কয় প্রকার?", "গতকাল", "🔬")
        )

        Column(
            modifier = Modifier.padding(horizontal = 16.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            recentChats.forEach { chat ->
                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable { onStartNewChat() },
                    shape = RoundedCornerShape(16.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
                ) {
                    Row(
                        modifier = Modifier.padding(14.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Box(
                            modifier = Modifier
                                .size(40.dp)
                                .clip(CircleShape)
                                .background(StudyPrimary.copy(alpha = 0.1f)),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(text = chat.third, fontSize = 20.sp)
                        }

                        Spacer(modifier = Modifier.width(12.dp))

                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = chat.first,
                                fontSize = 14.sp,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                            Text(
                                text = chat.second,
                                fontSize = 11.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }

                        Icon(
                            imageVector = Icons.Default.MoreVert,
                            contentDescription = "Options",
                            tint = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(30.dp))
    }
}

@Composable
private fun QuickToolGridCard(
    title: String,
    icon: String,
    modifier: Modifier = Modifier,
    onClick: () -> Unit
) {
    Card(
        modifier = modifier.clickable { onClick() },
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
    ) {
        Row(
            modifier = Modifier.padding(12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(36.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .background(StudyPrimary.copy(alpha = 0.1f)),
                contentAlignment = Alignment.Center
            ) {
                Text(text = icon, fontSize = 18.sp)
            }
            Spacer(modifier = Modifier.width(10.dp))
            Text(
                text = title,
                fontSize = 12.sp,
                fontWeight = FontWeight.Medium,
                color = MaterialTheme.colorScheme.onSurface,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}

// ==========================================
// 2. AI CHAT MAIN VIEW
// ==========================================
@Composable
private fun AiChatMainView(
    messages: List<ChatMessageEntity>,
    isAiLoading: Boolean,
    inputText: String,
    onInputTextChange: (String) -> Unit,
    onSendMessage: (String) -> Unit,
    onBackToHome: () -> Unit,
    onSaveNote: (String) -> Unit,
    onOpenToolsSheet: () -> Unit,
    onOpenSettings: () -> Unit,
    attachedFileName: String?,
    onClearAttachment: () -> Unit,
    onAttachFile: (String) -> Unit
) {
    val listState = rememberLazyListState()
    val context = LocalContext.current

    LaunchedEffect(messages.size) {
        if (messages.isNotEmpty()) {
            listState.animateScrollToItem(messages.size - 1)
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
    ) {
        // Chat Top Bar
        Surface(
            color = MaterialTheme.colorScheme.surface,
            shadowElevation = 2.dp
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 12.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    IconButton(onClick = onBackToHome) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                    }

                    Box(
                        modifier = Modifier
                            .size(36.dp)
                            .clip(CircleShape)
                            .background(StudyPrimary.copy(alpha = 0.15f)),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(text = "🤖", fontSize = 20.sp)
                    }

                    Spacer(modifier = Modifier.width(10.dp))

                    Column {
                        Text(
                            text = "Medha Tutor AI",
                            fontSize = 16.sp,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Text(
                            text = "অনলাইন • প্রস্তুত সাহায্য করতে",
                            fontSize = 11.sp,
                            color = StudyAccentGreen,
                            fontWeight = FontWeight.Medium
                        )
                    }
                }

                Row {
                    IconButton(onClick = onOpenToolsSheet) {
                        Icon(Icons.Default.GridView, contentDescription = "Tools", tint = StudyPrimary)
                    }
                    IconButton(onClick = onOpenSettings) {
                        Icon(Icons.Default.Settings, contentDescription = "Settings", tint = MaterialTheme.colorScheme.onSurface)
                    }
                }
            }
        }

        // Chat Messages List
        LazyColumn(
            state = listState,
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .padding(horizontal = 14.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            // Default Welcome AI Card if list is small
            if (messages.size <= 1) {
                item {
                    AiWelcomeDemoCard()
                }
            }

            items(messages) { message ->
                if (message.sender == "AI") {
                    RichAiMessageBubble(
                        message = message,
                        onSaveNote = onSaveNote
                    )
                } else {
                    UserMessageBubble(text = message.text)
                }
            }

            if (isAiLoading) {
                item {
                    AiThinkingIndicator()
                }
            }
        }

        // Follow-up Prompt Suggestions Row
        val suggestedFollowUps = listOf(
            "আরও বিস্তারিত ব্যাখ্যা করো",
            "আরও উদাহরণ দাও",
            "ডায়াগ্রাম সহ বুঝিয়ে দাও",
            "এটির কুইজ তৈরি করো"
        )

        LazyRow(
            contentPadding = PaddingValues(horizontal = 14.dp, vertical = 6.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            items(suggestedFollowUps) { chip ->
                SuggestionChip(
                    onClick = { onSendMessage(chip) },
                    label = { Text(chip, fontSize = 12.sp, color = StudyPrimary) },
                    colors = SuggestionChipDefaults.suggestionChipColors(
                        containerColor = StudyPrimary.copy(alpha = 0.08f)
                    ),
                    border = SuggestionChipDefaults.suggestionChipBorder(
                        enabled = true,
                        borderColor = StudyPrimary.copy(alpha = 0.3f)
                    ),
                    shape = RoundedCornerShape(20.dp)
                )
            }
        }

        // Attached file chip if any
        if (attachedFileName != null) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 14.dp, vertical = 4.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Surface(
                    color = StudyPrimary.copy(alpha = 0.12f),
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(Icons.Default.AttachFile, contentDescription = null, tint = StudyPrimary, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(attachedFileName, fontSize = 12.sp, fontWeight = FontWeight.Bold, color = StudyPrimary)
                        Spacer(modifier = Modifier.width(6.dp))
                        Icon(
                            imageVector = Icons.Default.Close,
                            contentDescription = "Remove",
                            tint = Color.Red,
                            modifier = Modifier
                                .size(16.dp)
                                .clickable { onClearAttachment() }
                        )
                    }
                }
            }
        }

        // Input Controls Bar
        Surface(
            color = MaterialTheme.colorScheme.surface,
            shadowElevation = 8.dp
        ) {
            Column(modifier = Modifier.padding(8.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    // Attachment Menu Buttons
                    IconButton(onClick = { onAttachFile("ক্যামেরা_ছবি") }) {
                        Icon(Icons.Default.CameraAlt, contentDescription = "Camera", tint = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                    IconButton(onClick = { onAttachFile("গ্যালারি_ছবি") }) {
                        Icon(Icons.Default.Image, contentDescription = "Gallery", tint = MaterialTheme.colorScheme.onSurfaceVariant)
                    }

                    OutlinedTextField(
                        value = inputText,
                        onValueChange = onInputTextChange,
                        placeholder = { Text("যেকোনো প্রশ্ন লিখুন...", fontSize = 13.sp) },
                        shape = RoundedCornerShape(24.dp),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedContainerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f),
                            unfocusedContainerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f),
                            focusedBorderColor = StudyPrimary,
                            unfocusedBorderColor = Color.Transparent
                        ),
                        modifier = Modifier.weight(1f)
                    )

                    Spacer(modifier = Modifier.width(6.dp))

                    IconButton(onClick = {
                        Toast.makeText(context, "ভয়েস রেকর্ড চালু হয়েছে...", Toast.LENGTH_SHORT).show()
                        onSendMessage("পানির অণুর গঠন কেমন? এটি কেন সেরকম?")
                    }) {
                        Icon(Icons.Default.Mic, contentDescription = "Voice", tint = StudyPrimary)
                    }

                    Box(
                        modifier = Modifier
                            .size(42.dp)
                            .clip(CircleShape)
                            .background(StudyPrimary),
                        contentAlignment = Alignment.Center
                    ) {
                        IconButton(
                            onClick = {
                                if (inputText.isNotBlank()) {
                                    onSendMessage(inputText)
                                }
                            }
                        ) {
                            Icon(
                                imageVector = Icons.AutoMirrored.Filled.Send,
                                contentDescription = "Send",
                                tint = Color.White,
                                modifier = Modifier.size(18.dp)
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun AiWelcomeDemoCard() {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(20.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(text = "🤖", fontSize = 28.sp)
                Spacer(modifier = Modifier.width(10.dp))
                Column {
                    Text("Medha Tutor AI", fontWeight = FontWeight.Bold, fontSize = 15.sp)
                    Text("Class 10 NCTB সিলেবাস অনুযায়ী উত্তর দেবে", fontSize = 11.sp, color = StudyPrimary)
                }
            }

            Spacer(modifier = Modifier.height(12.dp))

            // Sample rich formatted demo explanation
            Text(
                text = "পানির অণুর রাসায়নিক সংকেত H₂O। এর গঠন বাঁকানো বা V আকৃতির।",
                fontSize = 14.sp,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.onSurface
            )

            Spacer(modifier = Modifier.height(8.dp))

            // Diagram Illustration Card
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(130.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(Color(0xFFF0F4FF)),
                contentAlignment = Alignment.Center
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            modifier = Modifier
                                .size(32.dp)
                                .clip(CircleShape)
                                .background(Color.Red),
                            contentAlignment = Alignment.Center
                        ) {
                            Text("O", color = Color.White, fontWeight = FontWeight.Bold)
                        }
                    }
                    Spacer(modifier = Modifier.height(6.dp))
                    Text("104.5°", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = StudyPrimary)
                    Spacer(modifier = Modifier.height(6.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(30.dp)) {
                        Box(
                            modifier = Modifier
                                .size(26.dp)
                                .clip(CircleShape)
                                .background(Color.Gray),
                            contentAlignment = Alignment.Center
                        ) {
                            Text("H", color = Color.White, fontSize = 11.sp)
                        }
                        Box(
                            modifier = Modifier
                                .size(26.dp)
                                .clip(CircleShape)
                                .background(Color.Gray),
                            contentAlignment = Alignment.Center
                        ) {
                            Text("H", color = Color.White, fontSize = 11.sp)
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(10.dp))

            Text(
                text = "অক্সিজেন (O) অধিক তড়িৎঋণাত্মক হওয়ায় সে ইলেকট্রন বেশি টানে, ফলে O আংশিক ঋণাত্মক (δ-) এবং H দুটি আংশিক ধনাত্মক (δ+) হয়। তাই পানি একটি মেরু অণু।",
                fontSize = 13.sp,
                lineHeight = 19.sp,
                color = MaterialTheme.colorScheme.onSurface
            )

            Spacer(modifier = Modifier.height(10.dp))

            // Key Points Summary Box
            Surface(
                color = MaterialTheme.colorScheme.surfaceVariant,
                shape = RoundedCornerShape(12.dp)
            ) {
                Column(modifier = Modifier.padding(10.dp)) {
                    Text("মূল পয়েন্টগুলো:", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                    Text("• গঠন: বাঁকানো (V আকৃতি)", fontSize = 12.sp)
                    Text("• বন্ড কোণ: 104.5°", fontSize = 12.sp)
                    Text("• O আংশিক ঋণাত্মক, H আংশিক ধনাত্মক", fontSize = 12.sp)
                    Text("• তাই পানি একটি মেরু অণু", fontSize = 12.sp)
                }
            }
        }
    }
}

@Composable
private fun RichAiMessageBubble(
    message: ChatMessageEntity,
    onSaveNote: (String) -> Unit
) {
    var isSaved by remember { mutableStateOf(false) }
    var isLiked by remember { mutableStateOf<Boolean?>(null) }
    val context = LocalContext.current

    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.Start
    ) {
        Column(modifier = Modifier.fillMaxWidth(0.95f)) {
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = MaterialTheme.colorScheme.surface,
                shadowElevation = 2.dp
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text("🤖", fontSize = 18.sp)
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("Medha Tutor", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = StudyPrimary)
                    }

                    Spacer(modifier = Modifier.height(8.dp))

                    Text(
                        text = message.text,
                        fontSize = 14.sp,
                        color = MaterialTheme.colorScheme.onSurface,
                        lineHeight = 20.sp
                    )

                    // Optional Math / Formula Block
                    if (!message.mathFormula.isNullOrBlank()) {
                        Spacer(modifier = Modifier.height(10.dp))
                        Card(
                            shape = RoundedCornerShape(12.dp),
                            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text(
                                text = message.mathFormula!!,
                                fontSize = 13.sp,
                                fontWeight = FontWeight.Bold,
                                color = StudyPrimary,
                                modifier = Modifier.padding(10.dp)
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    // Message Quick Action Bar
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row {
                            IconButton(onClick = {
                                Toast.makeText(context, "অনুলিপি করা হয়েছে", Toast.LENGTH_SHORT).show()
                            }, modifier = Modifier.size(32.dp)) {
                                Icon(Icons.Default.ContentCopy, contentDescription = "Copy", modifier = Modifier.size(16.dp))
                            }
                            IconButton(onClick = {
                                isLiked = true
                                Toast.makeText(context, "ধন্যবাদ! ফিডব্যাক নেওয়া হয়েছে", Toast.LENGTH_SHORT).show()
                            }, modifier = Modifier.size(32.dp)) {
                                Icon(
                                    Icons.Default.ThumbUp,
                                    contentDescription = "Like",
                                    tint = if (isLiked == true) StudyPrimary else MaterialTheme.colorScheme.onSurfaceVariant,
                                    modifier = Modifier.size(16.dp)
                                )
                            }
                            IconButton(onClick = {
                                isLiked = false
                            }, modifier = Modifier.size(32.dp)) {
                                Icon(
                                    Icons.Default.ThumbDown,
                                    contentDescription = "Dislike",
                                    tint = if (isLiked == false) Color.Red else MaterialTheme.colorScheme.onSurfaceVariant,
                                    modifier = Modifier.size(16.dp)
                                )
                            }
                            IconButton(onClick = {
                                Toast.makeText(context, "পড়ে শোনানো হচ্ছে...", Toast.LENGTH_SHORT).show()
                            }, modifier = Modifier.size(32.dp)) {
                                Icon(Icons.Default.VolumeUp, contentDescription = "Speak", modifier = Modifier.size(16.dp))
                            }
                        }

                        // Save Sticky Note Action
                        Surface(
                            onClick = {
                                if (!isSaved) {
                                    onSaveNote(message.text)
                                    isSaved = true
                                }
                            },
                            shape = RoundedCornerShape(10.dp),
                            color = if (isSaved) StudyAccentGreen.copy(alpha = 0.15f) else StudyPrimary.copy(alpha = 0.1f)
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                            ) {
                                Icon(
                                    imageVector = if (isSaved) Icons.Default.Check else Icons.Default.PushPin,
                                    contentDescription = null,
                                    tint = if (isSaved) StudyAccentGreen else StudyPrimary,
                                    modifier = Modifier.size(14.dp)
                                )
                                Spacer(modifier = Modifier.width(4.dp))
                                Text(
                                    text = if (isSaved) "নোটস-এ সেভড ✓" else "নোটস-এ সেভ করুন 📌",
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = if (isSaved) StudyAccentGreen else StudyPrimary
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun UserMessageBubble(text: String) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.End
    ) {
        Surface(
            shape = RoundedCornerShape(20.dp),
            color = StudyPrimary,
            modifier = Modifier.fillMaxWidth(0.8f)
        ) {
            Text(
                text = text,
                fontSize = 14.sp,
                color = Color.White,
                modifier = Modifier.padding(14.dp),
                lineHeight = 20.sp
            )
        }
    }
}

@Composable
private fun AiThinkingIndicator() {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier.padding(8.dp)
    ) {
        CircularProgressIndicator(
            modifier = Modifier.size(18.dp),
            color = StudyPrimary,
            strokeWidth = 2.dp
        )
        Spacer(modifier = Modifier.width(10.dp))
        Text(
            text = "Medha Tutor চিন্তা করছে...",
            fontSize = 12.sp,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
    }
}

// ==========================================
// 3. AI EXPLAIN VIEW
// ==========================================
@Composable
private fun AiExplainView(
    onBack: () -> Unit,
    onOpenSettings: () -> Unit
) {
    val context = LocalContext.current
    var isSimplerMode by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .verticalScroll(rememberScrollState())
    ) {
        // Top Bar
        Surface(color = MaterialTheme.colorScheme.surface, shadowElevation = 2.dp) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 12.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                    }
                    Text("AI Explain ✨", fontWeight = FontWeight.Bold, fontSize = 17.sp)
                }
                IconButton(onClick = onOpenSettings) {
                    Icon(Icons.Default.Settings, contentDescription = "Settings")
                }
            }
        }

        Spacer(modifier = Modifier.height(14.dp))

        Card(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp),
            shape = RoundedCornerShape(20.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text(
                    text = "টপিক: সালোকসংশ্লেষণ (Photosynthesis)",
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Bold,
                    color = StudyPrimary
                )

                Spacer(modifier = Modifier.height(8.dp))

                Text(
                    text = if (isSimplerMode)
                        "সহজ ভাষায়: গাছ যেভাবে সূর্যের আলো, পানি আর বাতাস ব্যবহার করে নিজের খাবার নিজে তৈরি করে, তাকেই সালোকসংশ্লেষণ বলে।"
                    else
                        "সবুজ উদ্ভিদ সূর্যের আলোকশক্তিকে কাজে লাগিয়ে কার্বন ডাই-অক্সাইড ও পানি থেকে খাদ্য (গ্লুকোজ) এবং অক্সিজেন তৈরি করার শারীরবৃত্তীয় প্রক্রিয়াই হলো সালোকসংশ্লেষণ।",
                    fontSize = 14.sp,
                    lineHeight = 20.sp,
                    color = MaterialTheme.colorScheme.onSurface
                )

                Spacer(modifier = Modifier.height(14.dp))

                // Chemical Equation Card
                Surface(
                    color = MaterialTheme.colorScheme.surfaceVariant,
                    shape = RoundedCornerShape(14.dp)
                ) {
                    Column(modifier = Modifier.padding(12.dp)) {
                        Text("রাসায়নিক সমীকরণ:", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = StudyPrimary)
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = "6CO₂ + 6H₂O  ⎯(আলো / ক্লোরোফিল)➔  C₆H₁₂O₆ + 6O₂",
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }

                Spacer(modifier = Modifier.height(14.dp))

                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Button(
                        onClick = { isSimplerMode = !isSimplerMode },
                        modifier = Modifier.weight(1f),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = if (isSimplerMode) StudyAccentGreen else StudyPrimary
                        ),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Text(if (isSimplerMode) "সাধারণ ব্যাখ্যা" else "সহজ ভাষায় বুঝিয়ে বলো 💡", fontSize = 12.sp)
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(20.dp))
    }
}

// ==========================================
// 4. AI QUIZ VIEW
// ==========================================
@Composable
private fun AiQuizView(
    onBack: () -> Unit,
    onOpenSettings: () -> Unit
) {
    var selectedOption by remember { mutableStateOf<Int?>(null) }
    var isSubmitted by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .verticalScroll(rememberScrollState())
    ) {
        Surface(color = MaterialTheme.colorScheme.surface, shadowElevation = 2.dp) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 12.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                    }
                    Text("AI Quiz Generator 🎯", fontWeight = FontWeight.Bold, fontSize = 17.sp)
                }
                IconButton(onClick = onOpenSettings) {
                    Icon(Icons.Default.Settings, contentDescription = "Settings")
                }
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        Card(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp),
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
                    Text("টপিক: সালোকসংশ্লেষণ", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = StudyPrimary)
                    Text("১ / ৬", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }

                Spacer(modifier = Modifier.height(12.dp))

                Text(
                    text = "১. সালোকসংশ্লেষণ প্রক্রিয়ায় কোন গ্যাসটি প্রধান কাঁচামাল হিসেবে ব্যবহার হয়?",
                    fontSize = 15.sp,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onSurface,
                    lineHeight = 22.sp
                )

                Spacer(modifier = Modifier.height(16.dp))

                val options = listOf(
                    "A. অক্সিজেন (O₂)",
                    "B. নাইট্রোজেন (N₂)",
                    "C. কার্বন ডাই-অক্সাইড (CO₂)",
                    "D. হাইড্রোজেন (H₂)"
                )

                options.forEachIndexed { index, option ->
                    val isCorrect = index == 2
                    val isSelected = selectedOption == index

                    val containerColor = when {
                        isSubmitted && isCorrect -> StudyAccentGreen.copy(alpha = 0.15f)
                        isSubmitted && isSelected && !isCorrect -> Color.Red.copy(alpha = 0.15f)
                        isSelected -> StudyPrimary.copy(alpha = 0.12f)
                        else -> MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f)
                    }

                    Card(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 4.dp)
                            .clickable {
                                if (!isSubmitted) {
                                    selectedOption = index
                                    isSubmitted = true
                                }
                            },
                        shape = RoundedCornerShape(12.dp),
                        colors = CardDefaults.cardColors(containerColor = containerColor)
                    ) {
                        Row(
                            modifier = Modifier.padding(14.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            RadioButton(
                                selected = isSelected,
                                onClick = {
                                    if (!isSubmitted) {
                                        selectedOption = index
                                        isSubmitted = true
                                    }
                                },
                                colors = RadioButtonDefaults.colors(selectedColor = StudyPrimary)
                            )
                            Spacer(modifier = Modifier.width(8.dp))
                            Text(text = option, fontSize = 14.sp, fontWeight = FontWeight.Medium)
                        }
                    }
                }

                if (isSubmitted) {
                    Spacer(modifier = Modifier.height(16.dp))
                    Surface(
                        color = StudyAccentGreen.copy(alpha = 0.1f),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Column(modifier = Modifier.padding(12.dp)) {
                            Text("ব্যাখ্যা:", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = StudyAccentGreen)
                            Text(
                                "সালোকসংশ্লেষণ প্রক্রিয়ায় উদ্ভিদ বাতাস থেকে কার্বন ডাই-অক্সাইড (CO₂) গ্যাস গ্রহণ করে গ্লুকোজ প্রস্তুত করে।",
                                fontSize = 12.sp,
                                lineHeight = 18.sp
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(16.dp))

                    Button(
                        onClick = {
                            selectedOption = null
                            isSubmitted = false
                        },
                        modifier = Modifier.fillMaxWidth(),
                        colors = ButtonDefaults.buttonColors(containerColor = StudyPrimary),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Text("পরবর্তী প্রশ্ন ➔", fontSize = 14.sp, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(20.dp))
    }
}

// ==========================================
// 5. AI SUMMARY VIEW
// ==========================================
@Composable
private fun AiSummaryView(
    onBack: () -> Unit,
    onOpenSettings: () -> Unit
) {
    val context = LocalContext.current

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .verticalScroll(rememberScrollState())
    ) {
        Surface(color = MaterialTheme.colorScheme.surface, shadowElevation = 2.dp) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 12.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                    }
                    Text("AI Summary 📑", fontWeight = FontWeight.Bold, fontSize = 17.sp)
                }
                IconButton(onClick = onOpenSettings) {
                    Icon(Icons.Default.Settings, contentDescription = "Settings")
                }
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        Card(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp),
            shape = RoundedCornerShape(20.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text("পাঠের সারাংশ", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = StudyPrimary)
                Text("টপিক: বাংলা সাহিত্য - কাজী নজরুল ইসলাম", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)

                Spacer(modifier = Modifier.height(12.dp))

                val bulletPoints = listOf(
                    "কাজী নজরুল ইসলাম সাম্যবাদী ও বিদ্রোহী কবি নামে পরিচিত।",
                    "তাঁর রচনায় বিদ্রোহ, সাম্য, মানবতা, প্রেম ও ধর্মীয় সম্প্রীতির কথা উঠে এসেছে।",
                    "তিনি কবিতা, গান, গল্প, উপন্যাস, প্রবন্ধসহ নানা ধরনের সাহিত্য রচনা করেছেন।",
                    "তাঁর বিখ্যাত কবিতার মধ্যে 'বিদ্রোহী', 'কান্ডারী হুশিয়ার', 'আনন্দের আমোদনে' উল্লেখযোগ্য।",
                    "নজরুলের সাহিত্য আজও আমাদের অনুপ্রেরণা যোগায়।"
                )

                bulletPoints.forEach { point ->
                    Row(
                        modifier = Modifier.padding(vertical = 4.dp),
                        verticalAlignment = Alignment.Top
                    ) {
                        Text("• ", fontWeight = FontWeight.Bold, color = StudyPrimary)
                        Text(point, fontSize = 13.sp, lineHeight = 19.sp)
                    }
                }

                Spacer(modifier = Modifier.height(16.dp))

                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Button(
                        onClick = { Toast.makeText(context, "অনুলিপি করা হয়েছে", Toast.LENGTH_SHORT).show() },
                        modifier = Modifier.weight(1f),
                        colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Text("কপি করুন", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurface)
                    }
                    Button(
                        onClick = { Toast.makeText(context, "শেয়ার লিঙ্ক তৈরি হয়েছে", Toast.LENGTH_SHORT).show() },
                        modifier = Modifier.weight(1f),
                        colors = ButtonDefaults.buttonColors(containerColor = StudyPrimary),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Text("শেয়ার করুন", fontSize = 12.sp)
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(20.dp))
    }
}

// ==========================================
// 6. LEARNING TOOLS MODAL SHEET
// ==========================================
@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun LearningToolsModalSheet(
    onDismiss: () -> Unit,
    onSelectTool: (String) -> Unit
) {
    ModalBottomSheet(
        onDismissRequest = onDismiss,
        shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(20.dp)
                .verticalScroll(rememberScrollState())
        ) {
            Text("AI টুলস 🛠️", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.onSurface)
            Spacer(modifier = Modifier.height(14.dp))

            Text("পড়াশোনার টুলস", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = StudyPrimary)
            Spacer(modifier = Modifier.height(8.dp))

            val studyTools = listOf(
                Pair("AI Explain", "যেকোনো টপিক সহজ ভাষায় বুঝিয়ে দেয়"),
                Pair("AI Summary", "লম্বা লেখা থেকে সংক্ষিপ্ত সার তৈরি করে"),
                Pair("AI Quiz", "যে কোনো টপিক থেকে কুইজ তৈরি করে"),
                Pair("AI Mind Map", "টপিকের মাইন্ড ম্যাপ তৈরি করে"),
                Pair("AI Flashcards", "স্মার্ট ফ্ল্যাশকার্ড তৈরি করে")
            )

            studyTools.forEach { tool ->
                ToolListItemRow(title = tool.first, desc = tool.second) { onSelectTool(tool.first) }
            }

            Spacer(modifier = Modifier.height(16.dp))

            Text("সহায়ক টুলস", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = StudyPrimary)
            Spacer(modifier = Modifier.height(8.dp))

            val helperTools = listOf(
                Pair("Translate", "বাংলা ⇄ English অনুবাদ করে"),
                Pair("Solve Math", "ধাপে ধাপে অঙ্ক সমাধান করে"),
                Pair("Grammar Check", "ইংরেজি ব্যাকরণ চেক করে"),
                Pair("Describe Image", "ছবির ব্যাখ্যা ও বিশ্লেষণ করে"),
                Pair("Unit Converter", "একক রূপান্তর করে")
            )

            helperTools.forEach { tool ->
                ToolListItemRow(title = tool.first, desc = tool.second) { onSelectTool(tool.first) }
            }

            Spacer(modifier = Modifier.height(20.dp))
        }
    }
}

@Composable
private fun ToolListItemRow(
    title: String,
    desc: String,
    onClick: () -> Unit
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 4.dp)
            .clickable { onClick() },
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f))
    ) {
        Row(
            modifier = Modifier.padding(12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(32.dp)
                    .clip(CircleShape)
                    .background(StudyPrimary.copy(alpha = 0.15f)),
                contentAlignment = Alignment.Center
            ) {
                Icon(Icons.Default.AutoAwesome, contentDescription = null, tint = StudyPrimary, modifier = Modifier.size(16.dp))
            }
            Spacer(modifier = Modifier.width(12.dp))
            Column {
                Text(title, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                Text(desc, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
    }
}

// ==========================================
// 7. AI SETTINGS MODAL SHEET
// ==========================================
@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun AiSettingsModalSheet(
    onDismiss: () -> Unit
) {
    var language by remember { mutableStateOf("বাংলা") }
    var responseStyle by remember { mutableStateOf("বিস্তারিত") }
    var aiModel by remember { mutableStateOf("Medha Standard") }
    var voiceOutput by remember { mutableStateOf(true) }

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(20.dp)
                .verticalScroll(rememberScrollState())
        ) {
            Text("Settings / Preferences ⚙️", fontSize = 18.sp, fontWeight = FontWeight.Bold)

            Spacer(modifier = Modifier.height(16.dp))

            Text("চ্যাট ভাষা", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = StudyPrimary)
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                FilterChip(
                    selected = language == "বাংলা",
                    onClick = { language = "বাংলা" },
                    label = { Text("বাংলা") }
                )
                FilterChip(
                    selected = language == "English",
                    onClick = { language = "English" },
                    label = { Text("English") }
                )
            }

            Spacer(modifier = Modifier.height(14.dp))

            Text("উত্তরের ধরন", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = StudyPrimary)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf("সংক্ষিপ্ত", "বিস্তারিত", "ধাপে ধাপে").forEach { style ->
                    FilterChip(
                        selected = responseStyle == style,
                        onClick = { responseStyle = style },
                        label = { Text(style, fontSize = 12.sp) }
                    )
                }
            }

            Spacer(modifier = Modifier.height(14.dp))

            Text("AI মডেল", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = StudyPrimary)
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 4.dp),
                shape = RoundedCornerShape(12.dp)
            ) {
                Column(modifier = Modifier.padding(12.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("Medha Standard", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                        if (aiModel == "Medha Standard") {
                            Icon(Icons.Default.Check, contentDescription = null, tint = StudyAccentGreen)
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(14.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("ভয়েসে উত্তর", fontSize = 13.sp, fontWeight = FontWeight.Medium)
                Switch(
                    checked = voiceOutput,
                    onCheckedChange = { voiceOutput = it },
                    colors = SwitchDefaults.colors(checkedThumbColor = StudyPrimary)
                )
            }

            Spacer(modifier = Modifier.height(20.dp))
        }
    }
}
