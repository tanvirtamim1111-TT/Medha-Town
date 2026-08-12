package com.example.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ui.theme.StudyAccentGreen
import com.example.ui.theme.StudyAccentYellow
import com.example.ui.theme.StudyPrimary

private enum class ProfileDialogType {
    ACCOUNT_SETTINGS,
    STUDY_REMINDER,
    NOTIFICATIONS,
    LANGUAGE,
    HELP_SUPPORT,
    ABOUT_US
}

@Composable
fun ProfileScreen(
    isDarkMode: Boolean,
    onToggleDarkMode: () -> Unit,
    onNavigateToPremium: () -> Unit = {},
    onNavigateToLogin: () -> Unit = {},
    studentName: String = "Tanvir Hassan",
    selectedGrade: String = "Class 11-12 (HSC)",
    onLogout: () -> Unit = {},
    onSwitchGrade: (String) -> Unit = {}
) {
    var userName by remember { mutableStateOf(studentName) }
    var userEmail by remember { mutableStateOf("student@studyai.bd") }
    var selectedLanguage by remember { mutableStateOf("English") }
    var reminderEnabled by remember { mutableStateOf(true) }
    var reminderTime by remember { mutableStateOf("08:00 PM") }
    var notificationsEnabled by remember { mutableStateOf(true) }
    
    var activeDialog by remember { mutableStateOf<ProfileDialogType?>(null) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .verticalScroll(rememberScrollState())
            .padding(16.dp)
    ) {
        // Title
        Text(
            text = "Profile",
            fontSize = 22.sp,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.onBackground
        )

        Spacer(modifier = Modifier.height(20.dp))

        // Profile Header Card (Clickable to Edit)
        Card(
            shape = RoundedCornerShape(20.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
            modifier = Modifier
                .fillMaxWidth()
                .clickable { activeDialog = ProfileDialogType.ACCOUNT_SETTINGS }
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier
                        .size(64.dp)
                        .clip(CircleShape)
                        .background(StudyPrimary),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = Icons.Default.Person,
                        contentDescription = "Avatar",
                        tint = Color.White,
                        modifier = Modifier.size(36.dp)
                    )
                }

                Spacer(modifier = Modifier.width(16.dp))

                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = userName,
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                    Text(
                        text = userEmail,
                        fontSize = 12.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )

                    Spacer(modifier = Modifier.height(6.dp))

                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = StudyAccentGreen.copy(alpha = 0.15f)
                        ) {
                            Text(
                                text = "🎓 $selectedGrade",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = StudyAccentGreen,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                            )
                        }

                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = StudyPrimary.copy(alpha = 0.12f),
                            modifier = Modifier.clickable { onNavigateToPremium() }
                        ) {
                            Text(
                                text = "👑 Premium",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = StudyPrimary,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                            )
                        }
                    }
                }

                Icon(
                    imageVector = Icons.Default.Edit,
                    contentDescription = "Edit Profile",
                    tint = StudyPrimary,
                    modifier = Modifier.size(20.dp)
                )
            }
        }

        Spacer(modifier = Modifier.height(24.dp))

        // Profile Options Group
        Card(
            shape = RoundedCornerShape(20.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(vertical = 8.dp)) {
                ProfileOptionItem(
                    icon = Icons.Default.WorkspacePremium,
                    title = "Medha Town Premium Package 👑",
                    trailingText = "Upgrade",
                    onClick = onNavigateToPremium
                )
                Divider(modifier = Modifier.padding(horizontal = 16.dp), color = MaterialTheme.colorScheme.surfaceVariant)

                ProfileOptionItem(
                    icon = Icons.Default.Login,
                    title = "Sign In / Register",
                    onClick = onNavigateToLogin
                )
                Divider(modifier = Modifier.padding(horizontal = 16.dp), color = MaterialTheme.colorScheme.surfaceVariant)

                ProfileOptionItem(
                    icon = Icons.Default.AccountCircle,
                    title = "Account Settings",
                    onClick = { activeDialog = ProfileDialogType.ACCOUNT_SETTINGS }
                )
                Divider(modifier = Modifier.padding(horizontal = 16.dp), color = MaterialTheme.colorScheme.surfaceVariant)

                ProfileOptionItem(
                    icon = Icons.Default.Alarm,
                    title = "Study Reminder",
                    trailingText = if (reminderEnabled) reminderTime else "Off",
                    onClick = { activeDialog = ProfileDialogType.STUDY_REMINDER }
                )
                Divider(modifier = Modifier.padding(horizontal = 16.dp), color = MaterialTheme.colorScheme.surfaceVariant)

                ProfileOptionItem(
                    icon = Icons.Default.Notifications,
                    title = "Notifications",
                    trailingText = if (notificationsEnabled) "On" else "Off",
                    onClick = { activeDialog = ProfileDialogType.NOTIFICATIONS }
                )
                Divider(modifier = Modifier.padding(horizontal = 16.dp), color = MaterialTheme.colorScheme.surfaceVariant)

                // Dark Mode Switch Row
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable { onToggleDarkMode() }
                        .padding(horizontal = 16.dp, vertical = 12.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(
                            imageVector = Icons.Default.DarkMode,
                            contentDescription = null,
                            tint = StudyPrimary,
                            modifier = Modifier.size(22.dp)
                        )
                        Spacer(modifier = Modifier.width(14.dp))
                        Text(
                            text = "Dark Mode",
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Medium,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                    }
                    Switch(
                        checked = isDarkMode,
                        onCheckedChange = { onToggleDarkMode() },
                        colors = SwitchDefaults.colors(
                            checkedThumbColor = Color.White,
                            checkedTrackColor = StudyPrimary
                        )
                    )
                }
                Divider(modifier = Modifier.padding(horizontal = 16.dp), color = MaterialTheme.colorScheme.surfaceVariant)

                ProfileOptionItem(
                    icon = Icons.Default.Language,
                    title = "Language",
                    trailingText = selectedLanguage,
                    onClick = { activeDialog = ProfileDialogType.LANGUAGE }
                )
                Divider(modifier = Modifier.padding(horizontal = 16.dp), color = MaterialTheme.colorScheme.surfaceVariant)

                ProfileOptionItem(
                    icon = Icons.Default.HelpOutline,
                    title = "Help & Support",
                    onClick = { activeDialog = ProfileDialogType.HELP_SUPPORT }
                )
                Divider(modifier = Modifier.padding(horizontal = 16.dp), color = MaterialTheme.colorScheme.surfaceVariant)

                ProfileOptionItem(
                    icon = Icons.Default.Info,
                    title = "About Us",
                    onClick = { activeDialog = ProfileDialogType.ABOUT_US }
                )
                Divider(modifier = Modifier.padding(horizontal = 16.dp), color = MaterialTheme.colorScheme.surfaceVariant)

                ProfileOptionItem(
                    icon = Icons.Default.ExitToApp,
                    title = "Log Out & Switch Class 🚪",
                    onClick = onLogout
                )
            }
        }

        Spacer(modifier = Modifier.height(30.dp))
    }

    // Interactive Dialogs
    when (activeDialog) {
        ProfileDialogType.ACCOUNT_SETTINGS -> {
            var tempName by remember { mutableStateOf(userName) }
            var tempEmail by remember { mutableStateOf(userEmail) }

            AlertDialog(
                onDismissRequest = { activeDialog = null },
                title = { Text("Account Settings") },
                text = {
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        OutlinedTextField(
                            value = tempName,
                            onValueChange = { tempName = it },
                            label = { Text("Name") },
                            modifier = Modifier.fillMaxWidth()
                        )
                        OutlinedTextField(
                            value = tempEmail,
                            onValueChange = { tempEmail = it },
                            label = { Text("Email") },
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                },
                confirmButton = {
                    Button(
                        onClick = {
                            if (tempName.isNotBlank()) userName = tempName
                            if (tempEmail.isNotBlank()) userEmail = tempEmail
                            activeDialog = null
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = StudyPrimary)
                    ) {
                        Text("Save", color = Color.White)
                    }
                },
                dismissButton = {
                    TextButton(onClick = { activeDialog = null }) {
                        Text("Cancel")
                    }
                }
            )
        }

        ProfileDialogType.STUDY_REMINDER -> {
            AlertDialog(
                onDismissRequest = { activeDialog = null },
                title = { Text("Study Reminder Settings") },
                text = {
                    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text("Enable Daily Reminder")
                            Switch(
                                checked = reminderEnabled,
                                onCheckedChange = { reminderEnabled = it }
                            )
                        }

                        if (reminderEnabled) {
                            Text("Reminder Time: $reminderTime", fontWeight = FontWeight.Bold)
                            Row(
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                listOf("06:00 AM", "02:00 PM", "08:00 PM", "10:00 PM").forEach { time ->
                                    FilterChip(
                                        selected = reminderTime == time,
                                        onClick = { reminderTime = time },
                                        label = { Text(time, fontSize = 11.sp) }
                                    )
                                }
                            }
                        }
                    }
                },
                confirmButton = {
                    Button(onClick = { activeDialog = null }) {
                        Text("OK")
                    }
                }
            )
        }

        ProfileDialogType.NOTIFICATIONS -> {
            AlertDialog(
                onDismissRequest = { activeDialog = null },
                title = { Text("Notification Settings") },
                text = {
                    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text("Study & AI Tips Notifications")
                            Switch(
                                checked = notificationsEnabled,
                                onCheckedChange = { notificationsEnabled = it }
                            )
                        }
                    }
                },
                confirmButton = {
                    Button(onClick = { activeDialog = null }) {
                        Text("Save")
                    }
                }
            )
        }

        ProfileDialogType.LANGUAGE -> {
            AlertDialog(
                onDismissRequest = { activeDialog = null },
                title = { Text("Change Language") },
                text = {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        listOf("Bangla", "English").forEach { lang ->
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clickable { selectedLanguage = lang }
                                    .padding(vertical = 8.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                RadioButton(
                                    selected = selectedLanguage == lang,
                                    onClick = { selectedLanguage = lang }
                                )
                                Spacer(modifier = Modifier.width(8.dp))
                                Text(lang, fontSize = 16.sp)
                            }
                        }
                    }
                },
                confirmButton = {
                    Button(onClick = { activeDialog = null }) {
                        Text("OK")
                    }
                }
            )
        }

        ProfileDialogType.HELP_SUPPORT -> {
            AlertDialog(
                onDismissRequest = { activeDialog = null },
                title = { Text("Help & Support") },
                text = {
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text("Welcome to the Medha Town Support Center!")
                        Text("📧 Email Support: support@medhatown.app", fontSize = 13.sp, color = StudyPrimary)
                        Text("📞 Helpline: +880 1700-000000", fontSize = 13.sp)
                        Text("Contact us anytime, we reply within 24 hours.", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                },
                confirmButton = {
                    Button(onClick = { activeDialog = null }) {
                        Text("Close")
                    }
                }
            )
        }

        ProfileDialogType.ABOUT_US -> {
            AlertDialog(
                onDismissRequest = { activeDialog = null },
                title = { Text("About Us") },
                text = {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text("Medha Town - AI Study Assistant", fontWeight = FontWeight.Bold, fontSize = 16.sp)
                        Text("Version: v1.0.0 (Premium Build)", fontSize = 12.sp, color = StudyPrimary)
                        Spacer(modifier = Modifier.height(4.dp))
                        Text("Medha Town is a smart AI-powered learning assistant for students.", fontSize = 13.sp)
                    }
                },
                confirmButton = {
                    Button(onClick = { activeDialog = null }) {
                        Text("OK")
                    }
                }
            )
        }

        null -> {}
    }
}

@Composable
private fun ProfileOptionItem(
    icon: ImageVector,
    title: String,
    trailingText: String? = null,
    onClick: () -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clickable { onClick() }
            .padding(horizontal = 16.dp, vertical = 14.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(
                imageVector = icon,
                contentDescription = title,
                tint = StudyPrimary,
                modifier = Modifier.size(22.dp)
            )
            Spacer(modifier = Modifier.width(14.dp))
            Text(
                text = title,
                fontSize = 14.sp,
                fontWeight = FontWeight.Medium,
                color = MaterialTheme.colorScheme.onSurface
            )
        }

        Row(verticalAlignment = Alignment.CenterVertically) {
            if (trailingText != null) {
                Text(
                    text = trailingText,
                    fontSize = 13.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                Spacer(modifier = Modifier.width(6.dp))
            }
            Icon(
                imageVector = Icons.Default.ChevronRight,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.size(20.dp)
            )
        }
    }
}

