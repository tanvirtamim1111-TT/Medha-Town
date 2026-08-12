package com.example.ui.screens

import androidx.compose.animation.*
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Email
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.PhotoCamera
import androidx.compose.material.icons.filled.School
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material.icons.filled.VisibilityOff
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ui.theme.StudyAccentGreen
import com.example.ui.theme.StudyPrimary
import kotlinx.coroutines.delay

enum class RegisterStep {
    SELECT_CLASS,
    SELECT_GROUP,
    USER_DETAILS,
    OTP_VERIFICATION,
    CONGRATS_SUMMARY
}

@Composable
fun RegisterScreen(
    onRegisterSuccess: (String, String) -> Unit,
    onNavigateToLogin: () -> Unit,
    onBack: () -> Unit
) {
    var currentStep by remember { mutableStateOf(RegisterStep.SELECT_CLASS) }
    
    // User Selections
    var selectedClass by remember { mutableStateOf("Class 10") }
    var selectedGroup by remember { mutableStateOf("Science") }
    var fullName by remember { mutableStateOf("") }
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var confirmPassword by remember { mutableStateOf("") }
    
    var isPasswordVisible by remember { mutableStateOf(false) }
    var isConfirmPasswordVisible by remember { mutableStateOf(false) }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    
    // OTP State
    var otpDigits by remember { mutableStateOf(listOf("6", "4", "2", "1", "8", "7")) }
    var timerSeconds by remember { mutableStateOf(25) }

    val classList = listOf(
        ClassOption("Class 6", "School Education", "📘"),
        ClassOption("Class 7", "School Education", "📗"),
        ClassOption("Class 8", "School Education", "📕"),
        ClassOption("Class 9", "Secondary (SSC)", "📙"),
        ClassOption("Class 10", "Secondary (SSC)", "📓"),
        ClassOption("Class 11", "Higher Secondary (HSC)", "🎓"),
        ClassOption("Class 12", "Higher Secondary (HSC)", "🎓"),
        ClassOption("Admission Test", "University Admission", "🏛️")
    )

    val groupList = listOf(
        GroupOption("Science", "Science", "🧪"),
        GroupOption("Arts / Humanities", "Arts / Humanities", "📚"),
        GroupOption("Business Studies", "Business Studies", "📊"),
        GroupOption("General / Other", "General Subjects", "🌐")
    )

    // Resend Timer Countdown
    LaunchedEffect(currentStep, timerSeconds) {
        if (currentStep == RegisterStep.OTP_VERIFICATION && timerSeconds > 0) {
            delay(1000L)
            timerSeconds -= 1
        }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 20.dp)
                .verticalScroll(rememberScrollState())
        ) {
            Spacer(modifier = Modifier.height(20.dp))

            // Top Navigation & Step Indicator Header
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(top = 16.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                IconButton(
                    onClick = {
                        when (currentStep) {
                            RegisterStep.SELECT_CLASS -> onBack()
                            RegisterStep.SELECT_GROUP -> currentStep = RegisterStep.SELECT_CLASS
                            RegisterStep.USER_DETAILS -> {
                                if (isClassWithGroup(selectedClass)) {
                                    currentStep = RegisterStep.SELECT_GROUP
                                } else {
                                    currentStep = RegisterStep.SELECT_CLASS
                                }
                            }
                            RegisterStep.OTP_VERIFICATION -> currentStep = RegisterStep.USER_DETAILS
                            RegisterStep.CONGRATS_SUMMARY -> currentStep = RegisterStep.OTP_VERIFICATION
                        }
                    },
                    modifier = Modifier
                        .size(40.dp)
                        .clip(CircleShape)
                        .background(MaterialTheme.colorScheme.surfaceVariant)
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                        contentDescription = "Back",
                        tint = MaterialTheme.colorScheme.onSurface,
                        modifier = Modifier.size(20.dp)
                    )
                }

                // Modern Step Indicator Dots
                Row(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    val stepIndex = currentStep.ordinal
                    RegisterStep.values().forEachIndexed { index, _ ->
                        val isActive = index == stepIndex
                        val isDone = index < stepIndex
                        Box(
                            modifier = Modifier
                                .height(6.dp)
                                .width(if (isActive) 24.dp else 8.dp)
                                .clip(RoundedCornerShape(3.dp))
                                .background(
                                    if (isActive) StudyPrimary
                                    else if (isDone) StudyPrimary.copy(alpha = 0.5f)
                                    else MaterialTheme.colorScheme.surfaceVariant
                                )
                        )
                    }
                }

                // Help or Skip
                TextButton(onClick = onNavigateToLogin) {
                    Text(
                        text = "Login",
                        color = StudyPrimary,
                        fontWeight = FontWeight.Bold,
                        fontSize = 14.sp
                    )
                }
            }

            Spacer(modifier = Modifier.height(20.dp))

            // Screen Content by Step
            when (currentStep) {
                RegisterStep.SELECT_CLASS -> {
                    StepSelectClass(
                        classList = classList,
                        selectedClass = selectedClass,
                        onSelectClass = { selectedClass = it },
                        onNext = {
                            if (isClassWithGroup(selectedClass)) {
                                currentStep = RegisterStep.SELECT_GROUP
                            } else {
                                selectedGroup = "General"
                                currentStep = RegisterStep.USER_DETAILS
                            }
                        }
                    )
                }
                RegisterStep.SELECT_GROUP -> {
                    StepSelectGroup(
                        selectedClass = selectedClass,
                        groupList = groupList,
                        selectedGroup = selectedGroup,
                        onSelectGroup = { selectedGroup = it },
                        onNext = { currentStep = RegisterStep.USER_DETAILS }
                    )
                }
                RegisterStep.USER_DETAILS -> {
                    StepUserDetails(
                        fullName = fullName,
                        onFullNameChange = { fullName = it; errorMessage = null },
                        email = email,
                        onEmailChange = { email = it; errorMessage = null },
                        password = password,
                        onPasswordChange = { password = it; errorMessage = null },
                        confirmPassword = confirmPassword,
                        onConfirmPasswordChange = { confirmPassword = it; errorMessage = null },
                        isPasswordVisible = isPasswordVisible,
                        onTogglePasswordVisibility = { isPasswordVisible = !isPasswordVisible },
                        isConfirmPasswordVisible = isConfirmPasswordVisible,
                        onToggleConfirmPasswordVisibility = { isConfirmPasswordVisible = !isConfirmPasswordVisible },
                        errorMessage = errorMessage,
                        onSubmit = {
                            if (fullName.isBlank()) {
                                errorMessage = "Please enter your full name"
                            } else if (email.isBlank() || !email.contains("@")) {
                                errorMessage = "Please enter a valid email"
                            } else if (password.length < 6) {
                                errorMessage = "Password must be at least 6 characters"
                            } else if (password != confirmPassword) {
                                errorMessage = "Passwords do not match"
                            } else {
                                errorMessage = null
                                currentStep = RegisterStep.OTP_VERIFICATION
                            }
                        }
                    )
                }
                RegisterStep.OTP_VERIFICATION -> {
                    StepOtpVerification(
                        email = email,
                        otpDigits = otpDigits,
                        onOtpDigitChange = { index, digit ->
                            val newList = otpDigits.toMutableList()
                            newList[index] = digit
                            otpDigits = newList
                        },
                        timerSeconds = timerSeconds,
                        onResend = { timerSeconds = 30 },
                        onVerify = { currentStep = RegisterStep.CONGRATS_SUMMARY }
                    )
                }
                RegisterStep.CONGRATS_SUMMARY -> {
                    StepCongratsSummary(
                        fullName = fullName.ifBlank { "Student User" },
                        selectedClass = selectedClass,
                        selectedGroup = selectedGroup,
                        email = email.ifBlank { "youremail@gmail.com" },
                        onStartApp = {
                            onRegisterSuccess(fullName.ifBlank { "Student User" }, selectedClass)
                        }
                    )
                }
            }

            Spacer(modifier = Modifier.height(30.dp))
        }
    }
}

private fun isClassWithGroup(className: String): Boolean {
    return className.contains("9") || className.contains("10") ||
           className.contains("11") || className.contains("12") ||
           className.contains("Admission")
}

data class ClassOption(val name: String, val category: String, val icon: String)
data class GroupOption(val name: String, val englishName: String, val icon: String)

// -------------------------------------------------------------
// STEP 1: SELECT CLASS
// -------------------------------------------------------------
@Composable
private fun StepSelectClass(
    classList: List<ClassOption>,
    selectedClass: String,
    onSelectClass: (String) -> Unit,
    onNext: () -> Unit
) {
    Column(modifier = Modifier.fillMaxWidth()) {
        Text(
            text = "Select Your Class 🎓",
            fontSize = 24.sp,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.onBackground
        )

        Spacer(modifier = Modifier.height(6.dp))

        Text(
            text = "Select your current level of study to customize your app experience.",
            fontSize = 14.sp,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            lineHeight = 20.sp
        )

        Spacer(modifier = Modifier.height(20.dp))

        // Student Role Badge Indicator
        Surface(
            shape = RoundedCornerShape(16.dp),
            color = StudyPrimary.copy(alpha = 0.08f),
            border = androidx.compose.foundation.BorderStroke(1.dp, StudyPrimary.copy(alpha = 0.2f)),
            modifier = Modifier.fillMaxWidth()
        ) {
            Row(
                modifier = Modifier.padding(14.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier
                        .size(40.dp)
                        .clip(CircleShape)
                        .background(StudyPrimary),
                    contentAlignment = Alignment.Center
                ) {
                    Text(text = "🎓", fontSize = 20.sp)
                }

                Spacer(modifier = Modifier.width(12.dp))

                Column {
                    Text(
                        text = "Student Account",
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onBackground
                    )
                    Text(
                        text = "Access all notes, books, and AI Tutor support",
                        fontSize = 12.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }

                Spacer(modifier = Modifier.weight(1f))

                Icon(
                    imageVector = Icons.Default.CheckCircle,
                    contentDescription = "Selected Student",
                    tint = StudyPrimary,
                    modifier = Modifier.size(22.dp)
                )
            }
        }

        Spacer(modifier = Modifier.height(20.dp))

        // Classes List
        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            classList.forEach { option ->
                val isSelected = option.name == selectedClass
                Surface(
                    shape = RoundedCornerShape(18.dp),
                    color = if (isSelected) StudyPrimary.copy(alpha = 0.06f) else MaterialTheme.colorScheme.surface,
                    border = androidx.compose.foundation.BorderStroke(
                        width = if (isSelected) 2.dp else 1.dp,
                        color = if (isSelected) StudyPrimary else MaterialTheme.colorScheme.outlineVariant
                    ),
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable { onSelectClass(option.name) }
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 16.dp, vertical = 14.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(text = option.icon, fontSize = 24.sp)

                        Spacer(modifier = Modifier.width(14.dp))

                        Column {
                            Text(
                                text = option.name,
                                fontSize = 15.sp,
                                fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium,
                                color = if (isSelected) StudyPrimary else MaterialTheme.colorScheme.onSurface
                            )
                            Text(
                                text = option.category,
                                fontSize = 12.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }

                        Spacer(modifier = Modifier.weight(1f))

                        if (isSelected) {
                            Box(
                                modifier = Modifier
                                    .size(24.dp)
                                    .clip(CircleShape)
                                    .background(StudyPrimary),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(
                                    imageVector = Icons.Default.Check,
                                    contentDescription = "Selected",
                                    tint = Color.White,
                                    modifier = Modifier.size(16.dp)
                                )
                            }
                        } else {
                            Box(
                                modifier = Modifier
                                    .size(22.dp)
                                    .clip(CircleShape)
                                    .border(1.5.dp, MaterialTheme.colorScheme.outline, CircleShape)
                            )
                        }
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(24.dp))

        // Next Action Button
        Button(
            onClick = onNext,
            colors = ButtonDefaults.buttonColors(containerColor = StudyPrimary),
            shape = RoundedCornerShape(26.dp),
            modifier = Modifier
                .fillMaxWidth()
                .height(52.dp)
        ) {
            Text(
                text = "Next ➔",
                fontSize = 16.sp,
                fontWeight = FontWeight.Bold,
                color = Color.White
            )
        }
    }
}

// -------------------------------------------------------------
// STEP 2: SELECT GROUP
// -------------------------------------------------------------
@Composable
private fun StepSelectGroup(
    selectedClass: String,
    groupList: List<GroupOption>,
    selectedGroup: String,
    onSelectGroup: (String) -> Unit,
    onNext: () -> Unit
) {
    Column(modifier = Modifier.fillMaxWidth()) {
        Text(
            text = "Select Your Group / Stream 🧪",
            fontSize = 24.sp,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.onBackground
        )

        Spacer(modifier = Modifier.height(6.dp))

        Text(
            text = "Select study group for $selectedClass.",
            fontSize = 14.sp,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            lineHeight = 20.sp
        )

        Spacer(modifier = Modifier.height(24.dp))

        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            groupList.forEach { group ->
                val isSelected = group.name == selectedGroup
                Surface(
                    shape = RoundedCornerShape(18.dp),
                    color = if (isSelected) StudyPrimary.copy(alpha = 0.08f) else MaterialTheme.colorScheme.surface,
                    border = androidx.compose.foundation.BorderStroke(
                        width = if (isSelected) 2.dp else 1.dp,
                        color = if (isSelected) StudyPrimary else MaterialTheme.colorScheme.outlineVariant
                    ),
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable { onSelectGroup(group.name) }
                ) {
                    Row(
                        modifier = Modifier.padding(18.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(text = group.icon, fontSize = 28.sp)

                        Spacer(modifier = Modifier.width(16.dp))

                        Column {
                            Text(
                                text = group.name,
                                fontSize = 16.sp,
                                fontWeight = if (isSelected) FontWeight.Bold else FontWeight.SemiBold,
                                color = if (isSelected) StudyPrimary else MaterialTheme.colorScheme.onSurface
                            )
                            Text(
                                text = group.englishName,
                                fontSize = 12.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }

                        Spacer(modifier = Modifier.weight(1f))

                        if (isSelected) {
                            Box(
                                modifier = Modifier
                                    .size(26.dp)
                                    .clip(CircleShape)
                                    .background(StudyPrimary),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(
                                    imageVector = Icons.Default.Check,
                                    contentDescription = "Selected",
                                    tint = Color.White,
                                    modifier = Modifier.size(16.dp)
                                )
                            }
                        } else {
                            Box(
                                modifier = Modifier
                                    .size(24.dp)
                                    .clip(CircleShape)
                                    .border(1.5.dp, MaterialTheme.colorScheme.outline, CircleShape)
                            )
                        }
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(32.dp))

        Button(
            onClick = onNext,
            colors = ButtonDefaults.buttonColors(containerColor = StudyPrimary),
            shape = RoundedCornerShape(26.dp),
            modifier = Modifier
                .fillMaxWidth()
                .height(52.dp)
        ) {
            Text(
                text = "Next ➔",
                fontSize = 16.sp,
                fontWeight = FontWeight.Bold,
                color = Color.White
            )
        }
    }
}

// -------------------------------------------------------------
// STEP 3: USER DETAILS & ACCOUNT CREATION
// -------------------------------------------------------------
@Composable
private fun StepUserDetails(
    fullName: String,
    onFullNameChange: (String) -> Unit,
    email: String,
    onEmailChange: (String) -> Unit,
    password: String,
    onPasswordChange: (String) -> Unit,
    confirmPassword: String,
    onConfirmPasswordChange: (String) -> Unit,
    isPasswordVisible: Boolean,
    onTogglePasswordVisibility: () -> Unit,
    isConfirmPasswordVisible: Boolean,
    onToggleConfirmPasswordVisibility: () -> Unit,
    errorMessage: String?,
    onSubmit: () -> Unit
) {
    Column(modifier = Modifier.fillMaxWidth()) {
        Text(
            text = "Enter Your Details 📝",
            fontSize = 24.sp,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.onBackground
        )

        Spacer(modifier = Modifier.height(6.dp))

        Text(
            text = "Provide your information to complete account creation.",
            fontSize = 14.sp,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )

        Spacer(modifier = Modifier.height(20.dp))

        // Profile Avatar Picker Illustration
        Box(
            modifier = Modifier.fillMaxWidth(),
            contentAlignment = Alignment.Center
        ) {
            Box(
                modifier = Modifier
                    .size(80.dp)
                    .clip(CircleShape)
                    .background(StudyPrimary.copy(alpha = 0.12f)),
                contentAlignment = Alignment.Center
            ) {
                Text(text = "👤", fontSize = 36.sp)

                Box(
                    modifier = Modifier
                        .size(26.dp)
                        .clip(CircleShape)
                        .background(StudyPrimary)
                        .align(Alignment.BottomEnd),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = Icons.Default.PhotoCamera,
                        contentDescription = "Camera",
                        tint = Color.White,
                        modifier = Modifier.size(14.dp)
                    )
                }
            }
        }

        Spacer(modifier = Modifier.height(20.dp))

        // Full Name Field
        OutlinedTextField(
            value = fullName,
            onValueChange = onFullNameChange,
            label = { Text("Full Name") },
            placeholder = { Text("Enter your name") },
            leadingIcon = {
                Icon(imageVector = Icons.Default.Person, contentDescription = "Name", tint = StudyPrimary)
            },
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(16.dp),
            singleLine = true
        )

        Spacer(modifier = Modifier.height(12.dp))

        // Email Field
        OutlinedTextField(
            value = email,
            onValueChange = onEmailChange,
            label = { Text("Email Address") },
            placeholder = { Text("youremail@gmail.com") },
            leadingIcon = {
                Icon(imageVector = Icons.Default.Email, contentDescription = "Email", tint = StudyPrimary)
            },
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(16.dp),
            singleLine = true,
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email)
        )

        Spacer(modifier = Modifier.height(12.dp))

        // Password Field
        OutlinedTextField(
            value = password,
            onValueChange = onPasswordChange,
            label = { Text("Password") },
            leadingIcon = {
                Icon(imageVector = Icons.Default.Lock, contentDescription = "Password", tint = StudyPrimary)
            },
            trailingIcon = {
                IconButton(onClick = onTogglePasswordVisibility) {
                    Icon(
                        imageVector = if (isPasswordVisible) Icons.Default.Visibility else Icons.Default.VisibilityOff,
                        contentDescription = "Toggle Password"
                    )
                }
            },
            visualTransformation = if (isPasswordVisible) VisualTransformation.None else PasswordVisualTransformation(),
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(16.dp),
            singleLine = true,
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password)
        )

        Spacer(modifier = Modifier.height(12.dp))

        // Confirm Password Field
        OutlinedTextField(
            value = confirmPassword,
            onValueChange = onConfirmPasswordChange,
            label = { Text("Confirm Password") },
            leadingIcon = {
                Icon(imageVector = Icons.Default.Lock, contentDescription = "Confirm Password", tint = StudyPrimary)
            },
            trailingIcon = {
                IconButton(onClick = onToggleConfirmPasswordVisibility) {
                    Icon(
                        imageVector = if (isConfirmPasswordVisible) Icons.Default.Visibility else Icons.Default.VisibilityOff,
                        contentDescription = "Toggle Password"
                    )
                }
            },
            visualTransformation = if (isConfirmPasswordVisible) VisualTransformation.None else PasswordVisualTransformation(),
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(16.dp),
            singleLine = true,
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password)
        )

        Spacer(modifier = Modifier.height(14.dp))

        // Live Password Validation Checklist
        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
            PasswordRequirementItem(text = "Must be 8+ characters", isValid = password.length >= 8)
            PasswordRequirementItem(text = "At least one uppercase letter", isValid = password.any { it.isUpperCase() })
            PasswordRequirementItem(text = "At least one number", isValid = password.any { it.isDigit() })
        }

        if (errorMessage != null) {
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = errorMessage,
                color = MaterialTheme.colorScheme.error,
                fontSize = 12.sp,
                fontWeight = FontWeight.Medium
            )
        }

        Spacer(modifier = Modifier.height(20.dp))

        Button(
            onClick = onSubmit,
            colors = ButtonDefaults.buttonColors(containerColor = StudyPrimary),
            shape = RoundedCornerShape(26.dp),
            modifier = Modifier
                .fillMaxWidth()
                .height(52.dp)
        ) {
            Text(
                text = "Create Account 🚀",
                fontSize = 16.sp,
                fontWeight = FontWeight.Bold,
                color = Color.White
            )
        }

        Spacer(modifier = Modifier.height(12.dp))

        Text(
            text = "By creating an account, you agree to our Terms & Privacy Policy.",
            fontSize = 11.sp,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            textAlign = TextAlign.Center,
            modifier = Modifier.fillMaxWidth()
        )
    }
}

@Composable
private fun PasswordRequirementItem(text: String, isValid: Boolean) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Icon(
            imageVector = Icons.Default.CheckCircle,
            contentDescription = null,
            tint = if (isValid) StudyAccentGreen else MaterialTheme.colorScheme.outlineVariant,
            modifier = Modifier.size(16.dp)
        )
        Spacer(modifier = Modifier.width(6.dp))
        Text(
            text = text,
            fontSize = 12.sp,
            color = if (isValid) StudyAccentGreen else MaterialTheme.colorScheme.onSurfaceVariant
        )
    }
}

// -------------------------------------------------------------
// STEP 4: OTP VERIFICATION
// -------------------------------------------------------------
@Composable
private fun StepOtpVerification(
    email: String,
    otpDigits: List<String>,
    onOtpDigitChange: (Int, String) -> Unit,
    timerSeconds: Int,
    onResend: () -> Unit,
    onVerify: () -> Unit
) {
    Column(
        modifier = Modifier.fillMaxWidth(),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text(
            text = "Verification Code 📬",
            fontSize = 24.sp,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.onBackground
        )

        Spacer(modifier = Modifier.height(6.dp))

        Text(
            text = "We sent a verification code to your email.",
            fontSize = 14.sp,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            textAlign = TextAlign.Center
        )

        Spacer(modifier = Modifier.height(20.dp))

        // Envelope Graphic Card
        Surface(
            shape = RoundedCornerShape(20.dp),
            color = StudyPrimary.copy(alpha = 0.08f),
            modifier = Modifier
                .fillMaxWidth(0.9f)
                .padding(vertical = 8.dp)
        ) {
            Column(
                modifier = Modifier.padding(20.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(text = "✉️", fontSize = 42.sp)
                Spacer(modifier = Modifier.height(8.dp))
                Text(
                    text = "Email: ${email.ifBlank { "youremail@gmail.com" }}",
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Bold,
                    color = StudyPrimary
                )
            }
        }

        Spacer(modifier = Modifier.height(24.dp))

        // 6 OTP Digit Boxes
        Row(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            otpDigits.forEachIndexed { index, digit ->
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = MaterialTheme.colorScheme.surface,
                    border = androidx.compose.foundation.BorderStroke(1.5.dp, StudyPrimary),
                    modifier = Modifier.size(46.dp)
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Text(
                            text = digit,
                            fontSize = 20.sp,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(20.dp))

        Text(
            text = if (timerSeconds > 0) "Didn't receive code? Resend in 00:${if (timerSeconds < 10) "0$timerSeconds" else timerSeconds}"
            else "Resend Code 🔄",
            fontSize = 13.sp,
            color = if (timerSeconds > 0) MaterialTheme.colorScheme.onSurfaceVariant else StudyPrimary,
            fontWeight = if (timerSeconds > 0) FontWeight.Normal else FontWeight.Bold,
            modifier = Modifier.clickable(enabled = timerSeconds == 0) { onResend() }
        )

        Spacer(modifier = Modifier.height(28.dp))

        Button(
            onClick = onVerify,
            colors = ButtonDefaults.buttonColors(containerColor = StudyPrimary),
            shape = RoundedCornerShape(26.dp),
            modifier = Modifier
                .fillMaxWidth()
                .height(52.dp)
        ) {
            Text(
                text = "Verify Code ➔",
                fontSize = 16.sp,
                fontWeight = FontWeight.Bold,
                color = Color.White
            )
        }
    }
}

// -------------------------------------------------------------
// STEP 5: CONGRATS SUMMARY
// -------------------------------------------------------------
@Composable
private fun StepCongratsSummary(
    fullName: String,
    selectedClass: String,
    selectedGroup: String,
    email: String,
    onStartApp: () -> Unit
) {
    Column(
        modifier = Modifier.fillMaxWidth(),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Spacer(modifier = Modifier.height(10.dp))

        // Success Checkmark Badge with Confetti look
        Box(
            modifier = Modifier
                .size(90.dp)
                .clip(CircleShape)
                .background(StudyAccentGreen),
            contentAlignment = Alignment.Center
        ) {
            Icon(
                imageVector = Icons.Default.Check,
                contentDescription = "Success",
                tint = Color.White,
                modifier = Modifier.size(50.dp)
            )
        }

        Spacer(modifier = Modifier.height(16.dp))

        Text(
            text = "Congratulations! 🎉",
            fontSize = 26.sp,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.onBackground
        )

        Spacer(modifier = Modifier.height(4.dp))

        Text(
            text = "Your account was created successfully",
            fontSize = 14.sp,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )

        Spacer(modifier = Modifier.height(24.dp))

        // Profile Summary Card
        Surface(
            shape = RoundedCornerShape(20.dp),
            color = MaterialTheme.colorScheme.surface,
            border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
            shadowElevation = 2.dp,
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(20.dp)) {
                Text(
                    text = "Profile Summary 📌",
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Bold,
                    color = StudyPrimary
                )

                Spacer(modifier = Modifier.height(14.dp))

                SummaryRow(label = "Name", value = fullName)
                Divider(modifier = Modifier.padding(vertical = 10.dp), color = MaterialTheme.colorScheme.surfaceVariant)
                SummaryRow(label = "Class", value = selectedClass)
                Divider(modifier = Modifier.padding(vertical = 10.dp), color = MaterialTheme.colorScheme.surfaceVariant)
                SummaryRow(label = "Group", value = selectedGroup)
                Divider(modifier = Modifier.padding(vertical = 10.dp), color = MaterialTheme.colorScheme.surfaceVariant)
                SummaryRow(label = "Role", value = "Student 🎓")
                Divider(modifier = Modifier.padding(vertical = 10.dp), color = MaterialTheme.colorScheme.surfaceVariant)
                SummaryRow(label = "Email", value = email)
            }
        }

        Spacer(modifier = Modifier.height(30.dp))

        Button(
            onClick = onStartApp,
            colors = ButtonDefaults.buttonColors(containerColor = StudyAccentGreen),
            shape = RoundedCornerShape(26.dp),
            modifier = Modifier
                .fillMaxWidth()
                .height(52.dp)
        ) {
            Text(
                text = "Get Started ➔",
                fontSize = 17.sp,
                fontWeight = FontWeight.Bold,
                color = Color.White
            )
        }
    }
}

@Composable
private fun SummaryRow(label: String, value: String) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = label,
            fontSize = 13.sp,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
        Text(
            text = value,
            fontSize = 14.sp,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.onSurface
        )
    }
}
