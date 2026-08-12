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
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.MenuBook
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
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.R
import com.example.data.local.entities.CourseEntity
import com.example.ui.theme.StudyAccentGreen
import com.example.ui.theme.StudyPrimary

// --- Data Models for Books ---
data class BookItem(
    val id: String,
    val title: String,
    val banglaTitle: String,
    val className: String,
    val subject: String,
    val publisher: String = "জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (NCTB)",
    val category: String, // "পাঠ্য বই", "সহায়ক বই", "মডেল টেস্ট"
    val totalPages: Int,
    val fileSizeMB: Double,
    val rating: Double,
    val ratingCount: String,
    val isFavorite: Boolean = false,
    val isDownloaded: Boolean = false,
    val readProgressPercent: Int = 0,
    val lastReadPage: Int = 1,
    val coverGradient: List<Color>,
    val coverIcon: String,
    val description: String,
    val tableOfContents: List<String>
)

data class BookChapter(
    val id: Int,
    val title: String,
    val pageNumber: Int,
    val isCompleted: Boolean = false,
    val content: String
)

data class BookQuizQuestion(
    val question: String,
    val options: List<String>,
    val correctAnswerIndex: Int,
    val explanation: String
)

// Demo Books Repository (Strictly Class 10 / SSC NCTB)
val demoNctbBooks = listOf(
    BookItem(
        id = "bengali_1",
        title = "Bangla 1st Paper",
        banglaTitle = "বাংলা ১ম পত্র",
        className = "দশম শ্রেণি (Class 10)",
        subject = "বাংলা",
        category = "পাঠ্য বই",
        totalPages = 296,
        fileSizeMB = 23.8,
        rating = 4.9,
        ratingCount = "12.4K",
        isFavorite = true,
        isDownloaded = true,
        readProgressPercent = 82,
        lastReadPage = 243,
        coverGradient = listOf(Color(0xFF1B5E20), Color(0xFF388E3C)),
        coverIcon = "📖",
        description = "দশম শ্রেণির বাংলা ১ম পত্র বইটি ভাষা শিক্ষার পাশাপাশি সাহিত্যচর্চা, ব্যাকরণ ও রচনাশৈলীর উপর ভিত্তি করে তৈরি। এটি শিক্ষার্থীদের ভাষা দক্ষতা বৃদ্ধিতে সহায়ক।",
        tableOfContents = listOf(
            "অধ্যায় ১: ভাষা, লিপি ও ব্যাকরণ",
            "অধ্যায় ২: আমার বাংলা ভাষা",
            "অধ্যায় ৩: ব্যাকরণ ও শব্দতত্ত্ব",
            "অধ্যায় ৪: পদ, বাক্য ও সমাস",
            "অধ্যায় ৫: বাংলা সাহিত্যকথা",
            "অধ্যায় ৬: কবিতা সমগ্র",
            "অধ্যায় ৭: প্রবন্ধ সংকলন",
            "অধ্যায় ৮: নাটক: বহিপীর",
            "অধ্যায় ৯: উপন্যাস: কাকতাড়ুয়া",
            "অধ্যায় ১০: নির্মিতি ও রচনা"
        )
    ),
    BookItem(
        id = "english_1",
        title = "English For Today",
        banglaTitle = "ইংরেজি ১ম পত্র",
        className = "দশম শ্রেণি (Class 10)",
        subject = "ইংরেজি",
        category = "পাঠ্য বই",
        totalPages = 240,
        fileSizeMB = 18.5,
        rating = 4.8,
        ratingCount = "9.8K",
        isFavorite = true,
        isDownloaded = true,
        readProgressPercent = 45,
        lastReadPage = 108,
        coverGradient = listOf(Color(0xFF0D47A1), Color(0xFF1976D2)),
        coverIcon = "🔤",
        description = "Official English For Today textbook for Class 9-10 published by NCTB, focusing on communicative language skills, grammar, and literature.",
        tableOfContents = listOf(
            "Unit 1: Father of the Nation",
            "Unit 2: Pastimes",
            "Unit 3: Events and Festivals",
            "Unit 4: Are We Aware?",
            "Unit 5: Nature and Environment",
            "Unit 6: Our Neighbours"
        )
    ),
    BookItem(
        id = "math_10",
        title = "General Mathematics",
        banglaTitle = "গণিত",
        className = "দশম শ্রেণি (Class 10)",
        subject = "গণিত",
        category = "পাঠ্য বই",
        totalPages = 320,
        fileSizeMB = 28.2,
        rating = 4.9,
        ratingCount = "15.2K",
        isFavorite = false,
        isDownloaded = true,
        readProgressPercent = 60,
        lastReadPage = 192,
        coverGradient = listOf(Color(0xFF4A148C), Color(0xFF7B1FA2)),
        coverIcon = "📐",
        description = "দশম শ্রেণির সাধারণ গণিত বইটিতে বীজগণিত, জ্যামিতি, ত্রিকোণমিতি, পরিমিতি ও পরিসংখ্যান সহজ ও প্রাঞ্জল ভাষায় উপস্থাপন করা হয়েছে।",
        tableOfContents = listOf(
            "অধ্যায় ১: বাস্তব সংখ্যা",
            "অধ্যায় ২: সেট ও ফাংশন",
            "অধ্যায় ৩: বীজগণিতীয় রাশি",
            "অধ্যায় ৪: সূচক ও লগারিদম",
            "অধ্যায় ৫: এক চলকবিশিষ্ট সমীকরণ",
            "অধ্যায় ৬: রেখা, কোণ ও ত্রিভুজ",
            "অধ্যায় ৭: ব্যবহারিক জ্যামিতি",
            "অধ্যায় ৮: বৃত্ত",
            "অধ্যায় ৯: ত্রিকোণমিতিক অনুপাত",
            "অধ্যায় ১০: দূরত্ব ও উচ্চতা",
            "অধ্যায় ১৬: পরিমিতি",
            "অধ্যায় ১৭: পরিসংখ্যান"
        )
    ),
    BookItem(
        id = "science_10",
        title = "General Science",
        banglaTitle = "বিজ্ঞান",
        className = "দশম শ্রেণি (Class 10)",
        subject = "বিজ্ঞান",
        category = "পাঠ্য বই",
        totalPages = 280,
        fileSizeMB = 22.0,
        rating = 4.7,
        ratingCount = "8.6K",
        isFavorite = false,
        isDownloaded = false,
        readProgressPercent = 25,
        lastReadPage = 70,
        coverGradient = listOf(Color(0xFF006064), Color(0xFF00838F)),
        coverIcon = "🔬",
        description = "সাধারণ বিজ্ঞান বইটি মানবিক ও ব্যবসায় শিক্ষা বিভাগের দশম শ্রেণির শিক্ষার্থীদের জন্য পদার্থ, রসায়ন ও জীববিজ্ঞানের মৌলিক ধারণার ওপর রচিত।",
        tableOfContents = listOf(
            "অধ্যায় ১: উন্নততর জীবনধারা",
            "অধ্যায় ২: জীবনের জন্য পানি",
            "অধ্যায় ৩: হৃদযন্ত্রের যত কথা",
            "অধ্যায় ৪: নবজীবনের সূচনা",
            "অধ্যায় ৫: দেখতে হলে আলো চাই",
            "অধ্যায় ৬: পলিমার"
        )
    ),
    BookItem(
        id = "bgs_10",
        title = "Bangladesh & Global Studies",
        banglaTitle = "বাংলাদেশ ও বিশ্বপরিচয়",
        className = "দশম শ্রেণি (Class 10)",
        subject = "বাওবি",
        category = "পাঠ্য বই",
        totalPages = 230,
        fileSizeMB = 19.4,
        rating = 4.6,
        ratingCount = "7.1K",
        isFavorite = true,
        isDownloaded = false,
        readProgressPercent = 10,
        lastReadPage = 23,
        coverGradient = listOf(Color(0xFFB71C1C), Color(0xFFC62828)),
        coverIcon = "🌐",
        description = "বাংলাদেশের ইতিহাস, সংস্কৃতি, ভূগোল, অর্থনীতি, নাগরিক জীবন ও আন্তর্জাতিক সম্পর্ক সম্পর্কিত বিস্তারিত সিলেবাস সংবলিত NCTB অনুমোদিত মূল পাঠ্যবই।",
        tableOfContents = listOf(
            "অধ্যায় ১: পূর্ব বাংলার আন্দোলন ও জাতীয়তাবাদের উত্থান",
            "অধ্যায় ২: স্বাধীন বাংলাদেশ",
            "অধ্যায় ৩: সৌরজগৎ ও ভূমণ্ডল",
            "অধ্যায় ৪: বাংলাদেশের ভূপ্রকৃতি ও জলবায়ু",
            "অধ্যায় ৫: বাংলাদেশের নদ-নদী ও প্রাকৃতিক সম্পদ"
        )
    ),
    BookItem(
        id = "ict_10",
        title = "Information & Communication Technology",
        banglaTitle = "তথ্য ও যোগাযোগ প্রযুক্তি",
        className = "দশম শ্রেণি (Class 10)",
        subject = "আইসিটি",
        category = "পাঠ্য বই",
        totalPages = 160,
        fileSizeMB = 14.5,
        rating = 4.9,
        ratingCount = "11.0K",
        isFavorite = true,
        isDownloaded = true,
        readProgressPercent = 90,
        lastReadPage = 144,
        coverGradient = listOf(Color(0xFF1A237E), Color(0xFF283593)),
        coverIcon = "💻",
        description = "ডিজিটাল বাংলাদেশ নির্মাণে আইসিটি শিক্ষার গুরুত্ব, কম্পিউটার সফটওয়্যার, ইন্টারনেট নিরাপত্তা, মাল্টিমিডিয়া ও গ্রাফিক্স শিক্ষার আধুনিক পাঠ্যবই।",
        tableOfContents = listOf(
            "অধ্যায় ১: তথ্য ও যোগাযোগ প্রযুক্তি এবং আমাদের বাংলাদেশ",
            "অধ্যায় ২: কম্পিউটার ও কম্পিউটার ব্যবহারকারীর নিরাপত্তা",
            "অধ্যায় ৩: আমার শিক্ষায় ইন্টারনেট",
            "অধ্যায় ৪: আমার লেখালেখি ও হিসাব",
            "অধ্যায় ৫: মাল্টিমিডিয়া ও গ্রাফিক্স",
            "অধ্যায় ৬: ডেটাবেজ-এর ব্যবহার"
        )
    )
)

// --- MAIN COURSES / BOOKS SCREEN ---
@Composable
fun CoursesScreen(
    courses: List<CourseEntity> = emptyList()
) {
    var searchQuery by remember { mutableStateOf("") }
    var selectedFilterCategory by remember { mutableStateOf("সকল বই") }
    var selectedSubject by remember { mutableStateOf("সব") }
    var isVoiceSearchActive by remember { mutableStateOf(false) }
    var favoriteBookIds by remember { mutableStateOf(setOf("bengali_1", "english_1", "ict_10")) }
    var downloadedBookIds by remember { mutableStateOf(setOf("bengali_1", "english_1", "math_10", "ict_10")) }
    
    // Reader Active State
    var activeReadingBook by remember { mutableStateOf<BookItem?>(null) }
    var activeDetailBook by remember { mutableStateOf<BookItem?>(null) }

    val context = LocalContext.current

    // Voice search simulation effect
    LaunchedEffect(isVoiceSearchActive) {
        if (isVoiceSearchActive) {
            searchQuery = "বাংলা"
            kotlinx.coroutines.delay(1200)
            isVoiceSearchActive = false
        }
    }

    if (activeReadingBook != null) {
        // Render Premium Book Reader View
        BookReaderScreen(
            book = activeReadingBook!!,
            onCloseReader = { activeReadingBook = null }
        )
    } else {
        // Render Main Books Hub
        Scaffold(
            topBar = {
                BooksTopBar(
                    searchQuery = searchQuery,
                    onSearchQueryChange = { searchQuery = it },
                    isVoiceSearchActive = isVoiceSearchActive,
                    onVoiceSearchClick = {
                        isVoiceSearchActive = true
                        Toast.makeText(context, "ভয়েস সার্চ চালু হচ্ছে...", Toast.LENGTH_SHORT).show()
                    }
                )
            }
        ) { paddingValues ->
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(paddingValues)
                    .background(MaterialTheme.colorScheme.background)
                    .verticalScroll(rememberScrollState())
            ) {
                // Filter Categories Chips
                val filterCategories = listOf("সকল বই", "পাঠ্য বই", "সহায়ক বই", "ডাউনলোডকৃত", "প্রিয় বই")
                LazyRow(
                    contentPadding = PaddingValues(horizontal = 16.dp, vertical = 10.dp),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    items(filterCategories) { category ->
                        val isSelected = selectedFilterCategory == category
                        FilterChip(
                            selected = isSelected,
                            onClick = { selectedFilterCategory = category },
                            label = {
                                Text(
                                    text = category,
                                    fontSize = 13.sp,
                                    fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium
                                )
                            },
                            leadingIcon = if (isSelected) {
                                { Icon(Icons.Default.Check, contentDescription = null, modifier = Modifier.size(16.dp)) }
                            } else null,
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = StudyPrimary,
                                selectedLabelColor = Color.White,
                                containerColor = MaterialTheme.colorScheme.surface,
                                labelColor = MaterialTheme.colorScheme.onSurface
                            ),
                            shape = RoundedCornerShape(20.dp)
                        )
                    }
                }

                // Subject Quick Filters Grid/Row
                val subjectList = listOf("সব", "বাংলা", "ইংরেজি", "গণিত", "বিজ্ঞান", "বাওবি", "আইসিটি")
                LazyRow(
                    contentPadding = PaddingValues(horizontal = 16.dp),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    items(subjectList) { subject ->
                        val isSelected = selectedSubject == subject
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(12.dp))
                                .background(if (isSelected) StudyPrimary.copy(alpha = 0.15f) else MaterialTheme.colorScheme.surface)
                                .border(
                                    width = 1.dp,
                                    color = if (isSelected) StudyPrimary else MaterialTheme.colorScheme.outlineVariant,
                                    shape = RoundedCornerShape(12.dp)
                                )
                                .clickable { selectedSubject = subject }
                                .padding(horizontal = 14.dp, vertical = 8.dp)
                        ) {
                            Text(
                                text = subject,
                                fontSize = 12.sp,
                                fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal,
                                color = if (isSelected) StudyPrimary else MaterialTheme.colorScheme.onSurface
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.height(16.dp))

                // Section 1: Continue Reading Card (চালিয়ে পড়ুন)
                val continueBook = demoNctbBooks.first() // Bengali 1st Paper
                SectionTitle(title = "চালিয়ে পড়ুন 📖", actionText = "সব দেখুন ➔") {
                    activeReadingBook = continueBook
                }

                ContinueReadingCard(
                    book = continueBook,
                    onContinueClick = { activeReadingBook = continueBook }
                )

                Spacer(modifier = Modifier.height(20.dp))

                // Section 2: AI Recommended Books
                SectionTitle(title = "আমাদের সুপারিশ (AI Recommended) ✨")
                
                // Filter demo books based on search & filters
                val filteredBooks = demoNctbBooks.filter { book ->
                    val matchesSearch = searchQuery.isBlank() ||
                            book.banglaTitle.contains(searchQuery, ignoreCase = true) ||
                            book.title.contains(searchQuery, ignoreCase = true) ||
                            book.subject.contains(searchQuery, ignoreCase = true)

                    val matchesCategory = when (selectedFilterCategory) {
                        "ডাউনলোডকৃত" -> downloadedBookIds.contains(book.id)
                        "প্রিয় বই" -> favoriteBookIds.contains(book.id)
                        "পাঠ্য বই" -> book.category == "পাঠ্য বই"
                        else -> true
                    }

                    val matchesSubject = if (selectedSubject == "সব") true else book.subject == selectedSubject

                    matchesSearch && matchesCategory && matchesSubject
                }

                LazyRow(
                    contentPadding = PaddingValues(horizontal = 16.dp),
                    horizontalArrangement = Arrangement.spacedBy(14.dp)
                ) {
                    items(filteredBooks) { book ->
                        val isFav = favoriteBookIds.contains(book.id)
                        val isDl = downloadedBookIds.contains(book.id)
                        BookCardPortrait(
                            book = book,
                            isFavorite = isFav,
                            isDownloaded = isDl,
                            onToggleFavorite = {
                                favoriteBookIds = if (isFav) favoriteBookIds - book.id else favoriteBookIds + book.id
                            },
                            onToggleDownload = {
                                downloadedBookIds = if (isDl) downloadedBookIds - book.id else downloadedBookIds + book.id
                                Toast.makeText(context, if (isDl) "বই ডাউনলোড তালিকা থেকে সরানো হয়েছে" else "বই ডাউনলোড শুরু হয়েছে", Toast.LENGTH_SHORT).show()
                            },
                            onBookClick = { activeDetailBook = book },
                            onReadClick = { activeReadingBook = book }
                        )
                    }
                }

                Spacer(modifier = Modifier.height(24.dp))

                // Section 3: Popular NCTB Class 10 Books Grid/List
                SectionTitle(title = "পাঠ্য বই (জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড)")

                Column(
                    modifier = Modifier.padding(horizontal = 16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    filteredBooks.forEach { book ->
                        val isFav = favoriteBookIds.contains(book.id)
                        val isDl = downloadedBookIds.contains(book.id)
                        BookCardListHorizontal(
                            book = book,
                            isFavorite = isFav,
                            isDownloaded = isDl,
                            onToggleFavorite = {
                                favoriteBookIds = if (isFav) favoriteBookIds - book.id else favoriteBookIds + book.id
                            },
                            onToggleDownload = {
                                downloadedBookIds = if (isDl) downloadedBookIds - book.id else downloadedBookIds + book.id
                            },
                            onBookClick = { activeDetailBook = book },
                            onReadClick = { activeReadingBook = book }
                        )
                    }
                }

                Spacer(modifier = Modifier.height(24.dp))

                // Section 4: Banner Card for Experience Preview
                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp)
                        .clickable { activeReadingBook = demoNctbBooks.first() },
                    shape = RoundedCornerShape(20.dp),
                    colors = CardDefaults.cardColors(containerColor = StudyPrimary.copy(alpha = 0.08f))
                ) {
                    Row(
                        modifier = Modifier.padding(18.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Box(
                            modifier = Modifier
                                .size(50.dp)
                                .clip(CircleShape)
                                .background(StudyPrimary),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(text = "🔍", fontSize = 24.sp)
                        }
                        Spacer(modifier = Modifier.width(16.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "ডেমো বই দিয়ে এক্সপেরিয়েন্স নিন",
                                fontSize = 15.sp,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.onBackground
                            )
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(
                                text = "বাংলা ১ম পত্র (দশম শ্রেণি) রিডার প্রভিউ এক্সপেরিয়েন্স দেখুন",
                                fontSize = 12.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        Button(
                            onClick = { activeReadingBook = demoNctbBooks.first() },
                            colors = ButtonDefaults.buttonColors(containerColor = StudyPrimary),
                            shape = RoundedCornerShape(12.dp)
                        ) {
                            Text("ডেমো পড়ুন", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                }

                Spacer(modifier = Modifier.height(30.dp))
            }
        }

        // Book Detail Modal Bottom Sheet
        if (activeDetailBook != null) {
            BookDetailBottomSheet(
                book = activeDetailBook!!,
                isFavorite = favoriteBookIds.contains(activeDetailBook!!.id),
                isDownloaded = downloadedBookIds.contains(activeDetailBook!!.id),
                onDismiss = { activeDetailBook = null },
                onReadClick = {
                    val target = activeDetailBook!!
                    activeDetailBook = null
                    activeReadingBook = target
                },
                onToggleFavorite = {
                    val id = activeDetailBook!!.id
                    favoriteBookIds = if (favoriteBookIds.contains(id)) favoriteBookIds - id else favoriteBookIds + id
                },
                onToggleDownload = {
                    val id = activeDetailBook!!.id
                    downloadedBookIds = if (downloadedBookIds.contains(id)) downloadedBookIds - id else downloadedBookIds + id
                    Toast.makeText(context, "ডাউনলোড স্টেট আপডেট করা হয়েছে", Toast.LENGTH_SHORT).show()
                }
            )
        }
    }
}

// --- TOP APP BAR FOR BOOKS HUB ---
@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun BooksTopBar(
    searchQuery: String,
    onSearchQueryChange: (String) -> Unit,
    isVoiceSearchActive: Boolean,
    onVoiceSearchClick: () -> Unit
) {
    Surface(
        color = MaterialTheme.colorScheme.surface,
        shadowElevation = 2.dp
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Image(
                        painter = painterResource(id = R.drawable.medha_town_logo),
                        contentDescription = "Logo",
                        contentScale = ContentScale.Crop,
                        modifier = Modifier
                            .size(36.dp)
                            .clip(RoundedCornerShape(8.dp))
                    )
                    Spacer(modifier = Modifier.width(10.dp))
                    Column {
                        Text(
                            text = "বই সমূহ",
                            fontSize = 20.sp,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onBackground
                        )
                        Text(
                            text = "স্মার্ট শিখুন, বুঝুন গভীরভাবে",
                            fontSize = 11.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }

                Row {
                    IconButton(onClick = { }) {
                        Icon(
                            imageVector = Icons.Default.BookmarkBorder,
                            contentDescription = "Bookmarks",
                            tint = StudyPrimary
                        )
                    }
                    IconButton(onClick = { }) {
                        Icon(
                            imageVector = Icons.Default.NotificationsNone,
                            contentDescription = "Notifications",
                            tint = MaterialTheme.colorScheme.onSurface
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(12.dp))

            // Search Box with Voice Search Icon
            OutlinedTextField(
                value = searchQuery,
                onValueChange = onSearchQueryChange,
                modifier = Modifier.fillMaxWidth(),
                placeholder = { Text("বই খুঁজুন (বিষয়, বই, অধ্যায় বা কীওয়ার্ড)", fontSize = 13.sp) },
                leadingIcon = {
                    Icon(
                        imageVector = Icons.Default.Search,
                        contentDescription = "Search",
                        tint = StudyPrimary
                    )
                },
                trailingIcon = {
                    IconButton(onClick = onVoiceSearchClick) {
                        Icon(
                            imageVector = if (isVoiceSearchActive) Icons.Default.GraphicEq else Icons.Default.Mic,
                            contentDescription = "Voice Search",
                            tint = if (isVoiceSearchActive) Color.Red else StudyPrimary
                        )
                    }
                },
                singleLine = true,
                shape = RoundedCornerShape(16.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = StudyPrimary,
                    unfocusedBorderColor = MaterialTheme.colorScheme.outlineVariant,
                    focusedContainerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.3f),
                    unfocusedContainerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.3f)
                )
            )
        }
    }
}

// --- SECTION TITLE ---
@Composable
private fun SectionTitle(
    title: String,
    actionText: String? = null,
    onActionClick: (() -> Unit)? = null
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 6.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = title,
            fontSize = 16.sp,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.onBackground
        )
        if (actionText != null && onActionClick != null) {
            Text(
                text = actionText,
                fontSize = 12.sp,
                fontWeight = FontWeight.Bold,
                color = StudyPrimary,
                modifier = Modifier.clickable { onActionClick() }
            )
        }
    }
}

// --- CONTINUE READING CARD ---
@Composable
private fun ContinueReadingCard(
    book: BookItem,
    onContinueClick: () -> Unit
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 6.dp)
            .clickable { onContinueClick() },
        shape = RoundedCornerShape(20.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(defaultElevation = 3.dp)
    ) {
        Row(
            modifier = Modifier.padding(16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            // Book Cover Small
            Box(
                modifier = Modifier
                    .width(68.dp)
                    .height(90.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .background(Brush.verticalGradient(book.coverGradient)),
                contentAlignment = Alignment.Center
            ) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.padding(4.dp)
                ) {
                    Text(text = book.coverIcon, fontSize = 24.sp)
                    Spacer(modifier = Modifier.height(2.dp))
                    Text(
                        text = book.banglaTitle,
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White,
                        textAlign = TextAlign.Center,
                        maxLines = 2
                    )
                }
            }

            Spacer(modifier = Modifier.width(16.dp))

            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = book.banglaTitle,
                    fontSize = 16.sp,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onSurface
                )
                Text(
                    text = "অধ্যায় ২ : আমার বাংলা ভাষা",
                    fontSize = 12.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )

                Spacer(modifier = Modifier.height(10.dp))

                Row(verticalAlignment = Alignment.CenterVertically) {
                    LinearProgressIndicator(
                        progress = { book.readProgressPercent / 100f },
                        modifier = Modifier
                            .weight(1f)
                            .height(6.dp)
                            .clip(RoundedCornerShape(3.dp)),
                        color = StudyPrimary,
                        trackColor = MaterialTheme.colorScheme.surfaceVariant
                    )
                    Spacer(modifier = Modifier.width(10.dp))
                    Text(
                        text = "${book.readProgressPercent}%",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        color = StudyPrimary
                    )
                }

                Spacer(modifier = Modifier.height(10.dp))

                Button(
                    onClick = onContinueClick,
                    shape = RoundedCornerShape(10.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = StudyPrimary),
                    contentPadding = PaddingValues(horizontal = 16.dp, vertical = 6.dp),
                    modifier = Modifier.height(36.dp)
                ) {
                    Text("পড়া চালিয়ে যান ➔", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}

// --- PORTRAIT BOOK CARD ---
@Composable
private fun BookCardPortrait(
    book: BookItem,
    isFavorite: Boolean,
    isDownloaded: Boolean,
    onToggleFavorite: () -> Unit,
    onToggleDownload: () -> Unit,
    onBookClick: () -> Unit,
    onReadClick: () -> Unit
) {
    Card(
        modifier = Modifier
            .width(140.dp)
            .clickable { onBookClick() },
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
    ) {
        Column(modifier = Modifier.padding(10.dp)) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(160.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(Brush.verticalGradient(book.coverGradient)),
                contentAlignment = Alignment.Center
            ) {
                // Top icons row inside cover
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .align(Alignment.TopCenter)
                        .padding(6.dp),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    IconButton(
                        onClick = onToggleFavorite,
                        modifier = Modifier
                            .size(28.dp)
                            .background(Color.Black.copy(alpha = 0.3f), CircleShape)
                    ) {
                        Icon(
                            imageVector = if (isFavorite) Icons.Default.Favorite else Icons.Default.FavoriteBorder,
                            contentDescription = "Favorite",
                            tint = if (isFavorite) Color.Red else Color.White,
                            modifier = Modifier.size(16.dp)
                        )
                    }

                    IconButton(
                        onClick = onToggleDownload,
                        modifier = Modifier
                            .size(28.dp)
                            .background(Color.Black.copy(alpha = 0.3f), CircleShape)
                    ) {
                        Icon(
                            imageVector = if (isDownloaded) Icons.Default.CheckCircle else Icons.Default.Download,
                            contentDescription = "Download",
                            tint = if (isDownloaded) StudyAccentGreen else Color.White,
                            modifier = Modifier.size(16.dp)
                        )
                    }
                }

                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.padding(8.dp)
                ) {
                    Text(text = book.coverIcon, fontSize = 32.sp)
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = book.banglaTitle,
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White,
                        textAlign = TextAlign.Center,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis
                    )
                    Text(
                        text = "দশম শ্রেণি",
                        fontSize = 10.sp,
                        color = Color.White.copy(alpha = 0.8f)
                    )
                }
            }

            Spacer(modifier = Modifier.height(8.dp))

            Text(
                text = book.banglaTitle,
                fontSize = 13.sp,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.onSurface,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "ক্লাস ১০",
                    fontSize = 11.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )

                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Default.Star, contentDescription = null, tint = Color(0xFFFFB300), modifier = Modifier.size(12.dp))
                    Spacer(modifier = Modifier.width(2.dp))
                    Text(text = "${book.rating}", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}

// --- HORIZONTAL LIST BOOK CARD ---
@Composable
private fun BookCardListHorizontal(
    book: BookItem,
    isFavorite: Boolean,
    isDownloaded: Boolean,
    onToggleFavorite: () -> Unit,
    onToggleDownload: () -> Unit,
    onBookClick: () -> Unit,
    onReadClick: () -> Unit
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .clickable { onBookClick() },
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
                    .width(55.dp)
                    .height(72.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .background(Brush.verticalGradient(book.coverGradient)),
                contentAlignment = Alignment.Center
            ) {
                Text(text = book.coverIcon, fontSize = 22.sp)
            }

            Spacer(modifier = Modifier.width(14.dp))

            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = book.banglaTitle,
                    fontSize = 15.sp,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onSurface
                )
                Text(
                    text = book.title,
                    fontSize = 12.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )

                Spacer(modifier = Modifier.height(4.dp))

                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Default.Star, contentDescription = null, tint = Color(0xFFFFB300), modifier = Modifier.size(13.dp))
                        Spacer(modifier = Modifier.width(2.dp))
                        Text(text = "${book.rating}", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                    }

                    Text(text = "•", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Text(text = "${book.totalPages} পৃষ্ঠা", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Text(text = "•", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Text(text = "${book.fileSizeMB} MB", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            }

            Row {
                IconButton(onClick = onToggleFavorite) {
                    Icon(
                        imageVector = if (isFavorite) Icons.Default.Favorite else Icons.Default.FavoriteBorder,
                        contentDescription = "Favorite",
                        tint = if (isFavorite) Color.Red else MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }

                IconButton(onClick = onReadClick) {
                    Icon(
                        imageVector = Icons.Default.MenuBook,
                        contentDescription = "Read",
                        tint = StudyPrimary
                    )
                }
            }
        }
    }
}

// --- BOOK DETAIL BOTTOM SHEET ---
@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun BookDetailBottomSheet(
    book: BookItem,
    isFavorite: Boolean,
    isDownloaded: Boolean,
    onDismiss: () -> Unit,
    onReadClick: () -> Unit,
    onToggleFavorite: () -> Unit,
    onToggleDownload: () -> Unit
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
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.Top
            ) {
                Row(modifier = Modifier.weight(1f)) {
                    Box(
                        modifier = Modifier
                            .width(80.dp)
                            .height(105.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .background(Brush.verticalGradient(book.coverGradient)),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(text = book.coverIcon, fontSize = 32.sp)
                    }

                    Spacer(modifier = Modifier.width(16.dp))

                    Column {
                        Text(
                            text = book.banglaTitle,
                            fontSize = 18.sp,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Text(
                            text = book.className,
                            fontSize = 13.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = book.publisher,
                            fontSize = 11.sp,
                            color = StudyPrimary,
                            fontWeight = FontWeight.Bold
                        )

                        Spacer(modifier = Modifier.height(8.dp))

                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Default.Star, contentDescription = null, tint = Color(0xFFFFB300), modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text(text = "${book.rating} (${book.ratingCount})", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                }

                IconButton(onClick = onToggleFavorite) {
                    Icon(
                        imageVector = if (isFavorite) Icons.Default.Favorite else Icons.Default.FavoriteBorder,
                        contentDescription = "Favorite",
                        tint = if (isFavorite) Color.Red else MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }

            Spacer(modifier = Modifier.height(20.dp))

            // Action Buttons Row
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Button(
                    onClick = onReadClick,
                    modifier = Modifier
                        .weight(1f)
                        .height(48.dp),
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = StudyPrimary)
                ) {
                    Icon(Icons.Default.MenuBook, contentDescription = null)
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("এখনই পড়ুন", fontSize = 15.sp, fontWeight = FontWeight.Bold)
                }

                OutlinedButton(
                    onClick = onToggleDownload,
                    modifier = Modifier.height(48.dp),
                    shape = RoundedCornerShape(14.dp)
                ) {
                    Icon(
                        imageVector = if (isDownloaded) Icons.Default.CheckCircle else Icons.Default.Download,
                        contentDescription = null,
                        tint = if (isDownloaded) StudyAccentGreen else StudyPrimary
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(if (isDownloaded) "ডাউনলোডকৃত" else "ডাউনলোড", fontSize = 13.sp)
                }
            }

            Spacer(modifier = Modifier.height(20.dp))

            // Meta Details Badges Row
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f), RoundedCornerShape(14.dp))
                    .padding(14.dp),
                horizontalArrangement = Arrangement.SpaceAround
            ) {
                MetaInfoBadge(label = "অধ্যায়", value = "${book.tableOfContents.size}টি")
                MetaInfoBadge(label = "পৃষ্ঠা", value = "${book.totalPages}")
                MetaInfoBadge(label = "আকার", value = "${book.fileSizeMB} MB")
                MetaInfoBadge(label = "ভাষা", value = "বাংলা")
            }

            Spacer(modifier = Modifier.height(18.dp))

            Text(
                text = "বই সম্পর্কে",
                fontSize = 15.sp,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.onSurface
            )
            Spacer(modifier = Modifier.height(6.dp))
            Text(
                text = book.description,
                fontSize = 13.sp,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                lineHeight = 20.sp
            )

            Spacer(modifier = Modifier.height(18.dp))

            Text(
                text = "সূচিপত্র preview",
                fontSize = 15.sp,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.onSurface
            )
            Spacer(modifier = Modifier.height(8.dp))

            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                book.tableOfContents.take(5).forEach { chapterTitle ->
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 4.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(Icons.Default.CheckCircle, contentDescription = null, tint = StudyPrimary, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(10.dp))
                        Text(text = chapterTitle, fontSize = 13.sp, color = MaterialTheme.colorScheme.onSurface)
                    }
                }
            }

            Spacer(modifier = Modifier.height(20.dp))
        }
    }
}

@Composable
private fun MetaInfoBadge(label: String, value: String) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text(text = label, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
        Spacer(modifier = Modifier.height(2.dp))
        Text(text = value, fontSize = 13.sp, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.onSurface)
    }
}

// --- PREMIUM BOOK READER SCREEN & PREVIEW ---
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun BookReaderScreen(
    book: BookItem,
    onCloseReader: () -> Unit
) {
    var currentChapterIndex by remember { mutableStateOf(1) } // Chapter 2: আমার বাংলা ভাষা
    var fontSizeSp by remember { mutableStateOf(17) }
    var readerThemeMode by remember { mutableStateOf("light") } // "light", "sepia", "dark"
    var isBookmarked by remember { mutableStateOf(false) }
    var isFullScreen by remember { mutableStateOf(false) }
    
    // Bottom Sheets & Drawers
    var showChapterDrawer by remember { mutableStateOf(false) }
    var showFontSettingsSheet by remember { mutableStateOf(false) }
    var showAiToolsSheet by remember { mutableStateOf(false) }
    var showNoteModal by remember { mutableStateOf(false) }
    var showSearchInBookModal by remember { mutableStateOf(false) }
    var activeAiAction by remember { mutableStateOf<String?>(null) } // "EXPLAIN", "SUMMARY", "QUIZ", "TRANSLATE"

    var userNotesText by remember { mutableStateOf("আমার বাংলা ভাষা অধ্যায়ের গুরুত্বপূর্ণ লাইনগুলো নোট করে রাখলাম।") }
    var searchInBookQuery by remember { mutableStateOf("") }
    
    val context = LocalContext.current

    // Bengali Chapters for Class 10 Bengali 1st Paper
    val chapters = listOf(
        BookChapter(1, "অধ্যায় ১: ভাষা, লিপি ও ব্যাকরণ", 1, true, "ভাষাই মানুষের যোগাযোগের অন্যতম প্রধান মাধ্যম..."),
        BookChapter(2, "অধ্যায় ২: আমার বাংলা ভাষা", 24, false, "২.১ ভাষা কী?\n\nভাষা হলো মানুষের চিন্তা, অনুভূতি ও মনের ভাব প্রকাশের প্রধান ও শক্তিশালী মাধ্যম। আমাদের দেশের রাষ্ট্রভাষা বাংলা। এই ভাষার মাধ্যমে আমরা আমাদের সংস্কৃতি ও ঐতিহ্য ধারণ করি এবং একে অপরের সাথে সার্থকভাবে যোগাযোগ স্থাপন করি।\n\n২.২ বাংলা ভাষার উৎপত্তি ও ক্রমবিকাশ\n\nবাংলা ভাষা ইন্দো-ইউরোপীয় ভাষা পরিবারের অন্তর্গত। খ্রিষ্টীয় সপ্তম শতকে প্রাকৃত ভাষা থেকে অবহট্‌ঠের মাধ্যমে প্রাচীন বাংলা ভাষার সূচনা ঘটে। পরবর্তীতে মধ্যযুগ ও আধুনিক যুগে এটি সমৃদ্ধ রূপ ধারণ করে।\n\n২.৩ ব্যাকরণ ও ভাষা রীতি\n\nবাংলা ভাষায় প্রধানত দুইটি রীতি প্রচলিত: সাধু রীতি ও চলিত রীতি। আধুনিক কালে চলিত ও প্রমিত বাংলা ভাষাই সর্বত্র সর্বজনগ্রাহ্য রূপ হিসেবে ব্যবহৃত হয়।"),
        BookChapter(3, "অধ্যায় ৩: ব্যাকরণ - শব্দ, পদ, বাক্য ও সমাস", 48, false, "শব্দ গঠিত হয় এক বা একাধিক ধ্বনি দ্বারা। বাক্যের মৌলিক একক হলো পদ..."),
        BookChapter(4, "অধ্যায় ৪: রচনা ও ভাবসম্প্রসারণ", 85, false, "প্রবন্ধ রচনার মূল লক্ষ্য সুন্দর ও যুক্তিপূর্ণ ধারণা উপস্থাপন..."),
        BookChapter(5, "অধ্যায় ৫: সাহিত্যকর্ম - গদ্য সংকলন", 120, false, "বাংলা সাহিত্যের আধুনিক যুগে গদ্যের ভূমিকা অপরিসীম..."),
        BookChapter(6, "অধ্যায় ৬: কবিতা সমগ্র - বঙ্গবাণী ও কপোতাক্ষ নদ", 160, false, "হে বঙ্গ, ভাণ্ডারে তব বিবিধ রতন— তা সবে, অবোধ আমি, অবহেলা করি..."),
        BookChapter(7, "অধ্যায় ৭: প্রবন্ধ - একাত্তরের দিনগুলি", 195, false, "১৯৭১ সালের মুক্তিযুদ্ধের গৌরবোজ্জ্বল স্মৃতিকথা..."),
        BookChapter(8, "অধ্যায় ৮: নাটক - বহিপীর", 220, false, "সৈয়দ ওয়ালীউল্লাহর সামাজিক কুসংস্কারবিরোধী বিখ্যাত নাটক..."),
        BookChapter(9, "অধ্যায় ৯: উপন্যাস - কাকতাড়ুয়া", 250, false, "সেলিনা হোসেনের উপন্যাস, যেখানে কিশোর বুধার সাহসিকতার চিত্র ফুটে উঠেছে..."),
        BookChapter(10, "অধ্যায় ১০: অনুশীলনী ও মডেল টেস্ট", 280, false, "বোর্ড পরীক্ষার উপযোগী বাছাইকৃত নৈর্ব্যক্তিক ও সৃজনশীল প্রশ্নসমূহ...")
    )

    val currentChapter = chapters.find { it.id == currentChapterIndex } ?: chapters[1]

    // Color Scheme according to Reader Mode
    val readerBgColor = when (readerThemeMode) {
        "sepia" -> Color(0xFFFBF0D9)
        "dark" -> Color(0xFF121212)
        else -> Color(0xFFFFFFFF)
    }

    val readerTextColor = when (readerThemeMode) {
        "sepia" -> Color(0xFF3E2723)
        "dark" -> Color(0xFFE0E0E0)
        else -> Color(0xFF1F1F1F)
    }

    Scaffold(
        topBar = {
            if (!isFullScreen) {
                TopAppBar(
                    title = {
                        Column {
                            Text(
                                text = book.banglaTitle,
                                fontSize = 16.sp,
                                fontWeight = FontWeight.Bold,
                                color = readerTextColor
                            )
                            Text(
                                text = currentChapter.title,
                                fontSize = 11.sp,
                                color = readerTextColor.copy(alpha = 0.7f),
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                        }
                    },
                    navigationIcon = {
                        IconButton(onClick = onCloseReader) {
                            Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = readerTextColor)
                        }
                    },
                    actions = {
                        IconButton(onClick = { showSearchInBookModal = true }) {
                            Icon(Icons.Default.Search, contentDescription = "Search in book", tint = readerTextColor)
                        }
                        IconButton(onClick = {
                            isBookmarked = !isBookmarked
                            Toast.makeText(context, if (isBookmarked) "পৃষ্ঠা বুকমার্ক করা হয়েছে" else "বুকমার্ক সরানো হয়েছে", Toast.LENGTH_SHORT).show()
                        }) {
                            Icon(
                                imageVector = if (isBookmarked) Icons.Default.Bookmark else Icons.Default.BookmarkBorder,
                                contentDescription = "Bookmark",
                                tint = if (isBookmarked) StudyPrimary else readerTextColor
                            )
                        }
                        IconButton(onClick = { showAiToolsSheet = true }) {
                            Icon(Icons.Default.SmartToy, contentDescription = "AI Tools", tint = StudyPrimary)
                        }
                    },
                    colors = TopAppBarDefaults.topAppBarColors(containerColor = readerBgColor)
                )
            }
        },
        bottomBar = {
            if (!isFullScreen) {
                ReaderBottomBar(
                    onOpenChapters = { showChapterDrawer = true },
                    onOpenFontSettings = { showFontSettingsSheet = true },
                    onOpenAiTools = { showAiToolsSheet = true },
                    onOpenNotes = { showNoteModal = true },
                    bgColor = readerBgColor,
                    textColor = readerTextColor
                )
            }
        }
    ) { paddingValues ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(paddingValues)
                .background(readerBgColor)
        ) {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(horizontal = 20.dp, vertical = 14.dp)
                    .verticalScroll(rememberScrollState())
            ) {
                // Chapter Header
                Text(
                    text = currentChapter.title,
                    fontSize = (fontSizeSp + 4).sp,
                    fontWeight = FontWeight.Bold,
                    color = readerTextColor
                )

                Spacer(modifier = Modifier.height(14.dp))

                // Chapter Reading Content
                Text(
                    text = currentChapter.content,
                    fontSize = fontSizeSp.sp,
                    lineHeight = (fontSizeSp * 1.6).sp,
                    color = readerTextColor,
                    fontFamily = FontFamily.Serif
                )

                Spacer(modifier = Modifier.height(24.dp))

                // Illustrative Chapter Vector / Image Banner
                Card(
                    shape = RoundedCornerShape(16.dp),
                    colors = CardDefaults.cardColors(containerColor = StudyPrimary.copy(alpha = 0.08f)),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        modifier = Modifier.padding(16.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Text(text = "🇧🇩 ✨", fontSize = 36.sp)
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(
                            text = "“মোদের গরব, মোদের আশা, আ-মরি বাংলা ভাষা!”",
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Bold,
                            color = StudyPrimary,
                            textAlign = TextAlign.Center
                        )
                    }
                }

                Spacer(modifier = Modifier.height(40.dp))
            }

            // Page floating indicator bar
            Box(
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .padding(bottom = 12.dp)
                    .clip(CircleShape)
                    .background(readerTextColor.copy(alpha = 0.08f))
                    .padding(horizontal = 14.dp, vertical = 6.dp)
            ) {
                Text(
                    text = "পৃষ্ঠা ${currentChapter.pageNumber} / ${book.totalPages} (${book.readProgressPercent}%)",
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    color = readerTextColor
                )
            }
        }
    }

    // --- CHAPTERS DRAWER BOTTOM SHEET ---
    if (showChapterDrawer) {
        ModalBottomSheet(onDismissRequest = { showChapterDrawer = false }) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp)
            ) {
                Text(
                    text = "অধ্যায়সমূহ (সূচিপত্র)",
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onSurface
                )
                Spacer(modifier = Modifier.height(12.dp))

                LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(chapters) { ch ->
                        val isSelected = ch.id == currentChapterIndex
                        Card(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable {
                                    currentChapterIndex = ch.id
                                    showChapterDrawer = false
                                },
                            shape = RoundedCornerShape(12.dp),
                            colors = CardDefaults.cardColors(
                                containerColor = if (isSelected) StudyPrimary.copy(alpha = 0.12f) else MaterialTheme.colorScheme.surface
                            )
                        ) {
                            Row(
                                modifier = Modifier.padding(14.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(28.dp)
                                        .clip(CircleShape)
                                        .background(if (isSelected) StudyPrimary else MaterialTheme.colorScheme.surfaceVariant),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text(
                                        text = "${ch.id}",
                                        fontSize = 12.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = if (isSelected) Color.White else MaterialTheme.colorScheme.onSurface
                                    )
                                }
                                Spacer(modifier = Modifier.width(12.dp))
                                Text(
                                    text = ch.title,
                                    fontSize = 14.sp,
                                    fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium,
                                    color = if (isSelected) StudyPrimary else MaterialTheme.colorScheme.onSurface,
                                    modifier = Modifier.weight(1f)
                                )
                                Text(
                                    text = "পৃষ্ঠা ${ch.pageNumber}",
                                    fontSize = 11.sp,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                }
            }
        }
    }

    // --- FONT & THEME SETTINGS SHEET ---
    if (showFontSettingsSheet) {
        ModalBottomSheet(onDismissRequest = { showFontSettingsSheet = false }) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(20.dp)
            ) {
                Text(
                    text = "পাঠের সেটিংস",
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onSurface
                )

                Spacer(modifier = Modifier.height(16.dp))

                Text("ফন্ট সাইজ (${fontSizeSp}sp)", fontSize = 13.sp, fontWeight = FontWeight.Bold)
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Text("A-", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    Slider(
                        value = fontSizeSp.toFloat(),
                        onValueChange = { fontSizeSp = it.toInt() },
                        valueRange = 14f..28f,
                        modifier = Modifier.weight(1f)
                    )
                    Text("A+", fontSize = 18.sp, fontWeight = FontWeight.Bold)
                }

                Spacer(modifier = Modifier.height(16.dp))

                Text("থিম মোড", fontSize = 13.sp, fontWeight = FontWeight.Bold)
                Spacer(modifier = Modifier.height(8.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    ThemeOptionButton(
                        label = "আলো",
                        bgColor = Color.White,
                        textColor = Color.Black,
                        isSelected = readerThemeMode == "light",
                        onClick = { readerThemeMode = "light" },
                        modifier = Modifier.weight(1f)
                    )
                    ThemeOptionButton(
                        label = "সেপিয়া",
                        bgColor = Color(0xFFFBF0D9),
                        textColor = Color(0xFF3E2723),
                        isSelected = readerThemeMode == "sepia",
                        onClick = { readerThemeMode = "sepia" },
                        modifier = Modifier.weight(1f)
                    )
                    ThemeOptionButton(
                        label = "অন্ধকার",
                        bgColor = Color(0xFF121212),
                        textColor = Color.White,
                        isSelected = readerThemeMode == "dark",
                        onClick = { readerThemeMode = "dark" },
                        modifier = Modifier.weight(1f)
                    )
                }

                Spacer(modifier = Modifier.height(20.dp))
            }
        }
    }

    // --- AI READER TOOLS SHEET ---
    if (showAiToolsSheet) {
        ModalBottomSheet(onDismissRequest = { showAiToolsSheet = false }) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(20.dp)
                    .verticalScroll(rememberScrollState())
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Default.SmartToy, contentDescription = null, tint = StudyPrimary, modifier = Modifier.size(24.dp))
                    Spacer(modifier = Modifier.width(10.dp))
                    Text(
                        text = "Medha Town AI রীডার টুলস",
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                }

                Spacer(modifier = Modifier.height(16.dp))

                // AI Action Options Grid
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    AiToolChip(
                        title = "AI Explain",
                        desc = "সহজ ভাষায় ব্যাখ্যা",
                        icon = "💡",
                        onClick = { activeAiAction = "EXPLAIN" },
                        modifier = Modifier.weight(1f)
                    )
                    AiToolChip(
                        title = "AI Summary",
                        desc = "অধ্যায়ের সারসংক্ষেপ",
                        icon = "📄",
                        onClick = { activeAiAction = "SUMMARY" },
                        modifier = Modifier.weight(1f)
                    )
                }

                Spacer(modifier = Modifier.height(10.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    AiToolChip(
                        title = "AI Quiz",
                        desc = "অধ্যায় থেকে কুইজ",
                        icon = "🧩",
                        onClick = { activeAiAction = "QUIZ" },
                        modifier = Modifier.weight(1f)
                    )
                    AiToolChip(
                        title = "Translate",
                        desc = "অনুবাদ ও ব্যাকরণ",
                        icon = "🌐",
                        onClick = { activeAiAction = "TRANSLATE" },
                        modifier = Modifier.weight(1f)
                    )
                }

                Spacer(modifier = Modifier.height(20.dp))

                // Display Active AI Tool Result
                if (activeAiAction != null) {
                    Card(
                        shape = RoundedCornerShape(16.dp),
                        colors = CardDefaults.cardColors(containerColor = StudyPrimary.copy(alpha = 0.08f)),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            when (activeAiAction) {
                                "EXPLAIN" -> {
                                    Text("🤖 AI ব্যাখ্যা:", fontWeight = FontWeight.Bold, color = StudyPrimary, fontSize = 14.sp)
                                    Spacer(modifier = Modifier.height(6.dp))
                                    Text(
                                        text = "এই অধ্যায়ে মূলত বাংলা ভাষার উৎপত্তি, বিকাশ এবং সাধু ও চলিত রীতির পার্থক্য বোঝানো হয়েছে। প্রমিত বাংলা ভাষা আমাদের সব ধরনের দাপ্তরিক ও প্রাতিষ্ঠানিক যোগাযোগের প্রধান মাধ্যম।",
                                        fontSize = 13.sp,
                                        lineHeight = 18.sp
                                    )
                                }
                                "SUMMARY" -> {
                                    Text("📄 সারসংক্ষেপ:", fontWeight = FontWeight.Bold, color = StudyPrimary, fontSize = 14.sp)
                                    Spacer(modifier = Modifier.height(6.dp))
                                    Text(text = "• বাংলা ইন্দো-ইউরোপীয় ভাষা পরিবারের অংশ।\n• সপ্তম শতকে প্রাকৃত ভাষা থেকে অবহট্‌ঠের মাধ্যমে বাংলা ভাষার উৎপত্তি।\n• প্রমিত চলিত বাংলা ভাষা বর্তমানে সর্বজনগ্রাহ্য।", fontSize = 13.sp, lineHeight = 20.sp)
                                }
                                "QUIZ" -> {
                                    AiChapterQuizView()
                                }
                                "TRANSLATE" -> {
                                    Text("🌐 অনুবাদ (English Translation):", fontWeight = FontWeight.Bold, color = StudyPrimary, fontSize = 14.sp)
                                    Spacer(modifier = Modifier.height(6.dp))
                                    Text(text = "\"Language is the primary and most powerful medium for expressing human thoughts and emotions.\"", fontSize = 13.sp)
                                }
                            }
                        }
                    }
                }

                Spacer(modifier = Modifier.height(20.dp))
            }
        }
    }

    // --- NOTE MODAL SHEET ---
    if (showNoteModal) {
        AlertDialog(
            onDismissRequest = { showNoteModal = false },
            title = { Text("আমার নোটস 📝") },
            text = {
                OutlinedTextField(
                    value = userNotesText,
                    onValueChange = { userNotesText = it },
                    label = { Text("অধ্যায় ২ নোটস") },
                    modifier = Modifier.fillMaxWidth(),
                    minLines = 4
                )
            },
            confirmButton = {
                Button(onClick = {
                    showNoteModal = false
                    Toast.makeText(context, "নোট সংরক্ষণ করা হয়েছে!", Toast.LENGTH_SHORT).show()
                }) {
                    Text("সংরক্ষণ করুন")
                }
            },
            dismissButton = {
                TextButton(onClick = { showNoteModal = false }) {
                    Text("বাতিল")
                }
            }
        )
    }

    // --- SEARCH IN BOOK MODAL ---
    if (showSearchInBookModal) {
        AlertDialog(
            onDismissRequest = { showSearchInBookModal = false },
            title = { Text("বইয়ের ভেতরে খুঁজুন 🔍") },
            text = {
                OutlinedTextField(
                    value = searchInBookQuery,
                    onValueChange = { searchInBookQuery = it },
                    placeholder = { Text("কীওয়ার্ড লিখুন (যেমন: প্রাকৃত, চলিত, ব্যাকরণ)") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
            },
            confirmButton = {
                Button(onClick = {
                    showSearchInBookModal = false
                    Toast.makeText(context, "'${searchInBookQuery}' এর ৩টি ফলাফল পাওয়া গেছে", Toast.LENGTH_SHORT).show()
                }) {
                    Text("খুঁজুন")
                }
            },
            dismissButton = {
                TextButton(onClick = { showSearchInBookModal = false }) {
                    Text("বাতিল")
                }
            }
        )
    }
}

// --- READER BOTTOM TOOLBAR ---
@Composable
private fun ReaderBottomBar(
    onOpenChapters: () -> Unit,
    onOpenFontSettings: () -> Unit,
    onOpenAiTools: () -> Unit,
    onOpenNotes: () -> Unit,
    bgColor: Color,
    textColor: Color
) {
    Surface(
        color = bgColor,
        tonalElevation = 8.dp,
        shadowElevation = 8.dp
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 8.dp, horizontal = 12.dp),
            horizontalArrangement = Arrangement.SpaceAround,
            verticalAlignment = Alignment.CenterVertically
        ) {
            ReaderNavAction(icon = Icons.Default.Menu, label = "সূচিপত্র", tint = textColor, onClick = onOpenChapters)
            ReaderNavAction(icon = Icons.Default.TextFields, label = "সেটিংস", tint = textColor, onClick = onOpenFontSettings)
            
            // Center AI Tools Button
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier
                    .clickable { onOpenAiTools() }
            ) {
                Box(
                    modifier = Modifier
                        .size(44.dp)
                        .clip(CircleShape)
                        .background(StudyPrimary),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(Icons.Default.SmartToy, contentDescription = "AI", tint = Color.White, modifier = Modifier.size(22.dp))
                }
                Spacer(modifier = Modifier.height(2.dp))
                Text("AI টুলস", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = StudyPrimary)
            }

            ReaderNavAction(icon = Icons.Default.EditNote, label = "নোট", tint = textColor, onClick = onOpenNotes)
            ReaderNavAction(icon = Icons.Default.Highlight, label = "হাইলাইট", tint = textColor, onClick = onOpenFontSettings)
        }
    }
}

@Composable
private fun ReaderNavAction(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    label: String,
    tint: Color,
    onClick: () -> Unit
) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier
            .clip(CircleShape)
            .clickable { onClick() }
            .padding(horizontal = 8.dp, vertical = 4.dp)
    ) {
        Icon(imageVector = icon, contentDescription = label, tint = tint, modifier = Modifier.size(20.dp))
        Spacer(modifier = Modifier.height(2.dp))
        Text(text = label, fontSize = 10.sp, color = tint)
    }
}

@Composable
private fun ThemeOptionButton(
    label: String,
    bgColor: Color,
    textColor: Color,
    isSelected: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Box(
        modifier = modifier
            .height(42.dp)
            .clip(RoundedCornerShape(10.dp))
            .background(bgColor)
            .border(
                width = if (isSelected) 2.dp else 1.dp,
                color = if (isSelected) StudyPrimary else MaterialTheme.colorScheme.outlineVariant,
                shape = RoundedCornerShape(10.dp)
            )
            .clickable { onClick() },
        contentAlignment = Alignment.Center
    ) {
        Text(text = label, fontSize = 12.sp, fontWeight = FontWeight.Bold, color = textColor)
    }
}

@Composable
private fun AiToolChip(
    title: String,
    desc: String,
    icon: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Card(
        modifier = modifier.clickable { onClick() },
        shape = RoundedCornerShape(14.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
    ) {
        Row(
            modifier = Modifier.padding(12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(text = icon, fontSize = 22.sp)
            Spacer(modifier = Modifier.width(10.dp))
            Column {
                Text(text = title, fontSize = 13.sp, fontWeight = FontWeight.Bold, color = StudyPrimary)
                Text(text = desc, fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
    }
}

@Composable
private fun AiChapterQuizView() {
    var selectedOption by remember { mutableStateOf<Int?>(null) }
    val question = "বাংলা ভাষা প্রধানত কোন ভাষা পরিবারের অন্তর্গত?"
    val options = listOf("১. ইন্দো-ইউরোপীয়", "২. দ্রাবিড়", "৩. অস্ট্রিক", "৪. চীনা-তিব্বতি")
    val correctIdx = 0

    Column {
        Text("🧩 অধ্যায় কুইজ:", fontWeight = FontWeight.Bold, color = StudyPrimary, fontSize = 14.sp)
        Spacer(modifier = Modifier.height(6.dp))
        Text(question, fontSize = 13.sp, fontWeight = FontWeight.Bold)
        Spacer(modifier = Modifier.height(8.dp))

        options.forEachIndexed { idx, opt ->
            val isSelected = selectedOption == idx
            val isCorrect = idx == correctIdx

            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 4.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .background(
                        when {
                            selectedOption == null -> MaterialTheme.colorScheme.surface
                            isSelected && isCorrect -> StudyAccentGreen.copy(alpha = 0.2f)
                            isSelected && !isCorrect -> Color.Red.copy(alpha = 0.2f)
                            else -> MaterialTheme.colorScheme.surface
                        }
                    )
                    .border(
                        1.dp,
                        if (isSelected) StudyPrimary else MaterialTheme.colorScheme.outlineVariant,
                        RoundedCornerShape(10.dp)
                    )
                    .clickable { selectedOption = idx }
                    .padding(12.dp)
            ) {
                Text(opt, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurface)
            }
        }

        if (selectedOption != null) {
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = if (selectedOption == correctIdx) "✅ সঠিক উত্তর! বাংলা ইন্দো-ইউরোপীয় ভাষা পরিবারের অংশ।" else "❌ ভুল উত্তর! সঠিক উত্তর: ১. ইন্দো-ইউরোপীয়",
                fontSize = 12.sp,
                fontWeight = FontWeight.Bold,
                color = if (selectedOption == correctIdx) StudyAccentGreen else Color.Red
            )
        }
    }
}
