export interface AndroidSourceFile {
  path: string;
  folder: string;
  fileName: string;
  language: 'java' | 'xml' | 'gradle' | 'markdown';
  summary: string;
  content: string;
}

export const ANDROID_SOURCE_FILES: AndroidSourceFile[] = [
  {
    path: 'README.md',
    folder: 'Project Root',
    fileName: 'README.md',
    language: 'markdown',
    summary: 'Project overview, Android Studio setup steps, and SQLite schema summary.',
    content: `# FitTrack — Android Fitness Tracker App

FitTrack is a complete Android Studio project built with **Java**, **XML**, and **SQLite** for tracking daily steps, calories burned, workout logs, and weekly activity summaries.

## Project Specs
- **Project Name:** FitTrack
- **Platform:** Android (minSdk 24, targetSdk 34)
- **Language:** Java
- **UI:** XML + Material Components + MPAndroidChart
- **Database:** SQLite (\`fittrack.db\`)

## Main Screens
1. **Home Dashboard (\`MainActivity\`)** — Daily step progress bar, calories burned, active minutes, quick step logging, and recent workouts.
2. **Add Workout (\`AddWorkoutActivity\`)** — Form for exercise name, type, duration, intensity, auto-estimated calories, steps, date picker, and SQLite save/update.
3. **Weekly Progress (\`WeeklyProgressActivity\`)** — 7-day steps bar chart, weekly calorie totals, daily average steps, and workout count.
4. **Workout History (\`WorkoutHistoryActivity\`)** — Searchable & filterable \`RecyclerView\` with edit and delete confirmation dialogs.

## How to Run in Android Studio
1. Open **Android Studio** (Giraffe / Hedgehog / Jellyfish or newer).
2. Create a new project with **Empty Views Activity**, language **Java**, package name \`com.fittrack.app\`.
3. Copy each file in this ZIP into its matching folder under \`app/src/main/\` and replace \`app/build.gradle\`.
4. Add JitPack to \`settings.gradle\`:
   \`\`\`groovy
   dependencyResolutionManagement {
       repositories {
           google()
           mavenCentral()
           maven { url 'https://jitpack.io' }
       }
   }
   \`\`\`
5. Click **Sync Now**, then run on an Android emulator or physical device (minimum 8 GB RAM recommended).
`,
  },
  {
    path: 'app/build.gradle',
    folder: 'Gradle',
    fileName: 'build.gradle',
    language: 'gradle',
    summary: 'Module Gradle dependencies including Material Design, RecyclerView, and MPAndroidChart.',
    content: `plugins {
    id 'com.android.application'
}

android {
    namespace 'com.fittrack.app'
    compileSdk 34

    defaultConfig {
        applicationId "com.fittrack.app"
        minSdk 24
        targetSdk 34
        versionCode 1
        versionName "1.0"
    }

    buildTypes {
        release {
            minifyEnabled false
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }

    compileOptions {
        sourceCompatibility JavaVersion.VERSION_11
        targetCompatibility JavaVersion.VERSION_11
    }
}

dependencies {
    implementation 'androidx.appcompat:appcompat:1.7.0'
    implementation 'com.google.android.material:material:1.12.0'
    implementation 'androidx.constraintlayout:constraintlayout:2.1.4'
    implementation 'androidx.recyclerview:recyclerview:1.3.2'
    implementation 'androidx.cardview:cardview:1.0.0'
    // Bar & line charts for Weekly Progress screen
    implementation 'com.github.PhilJay:MPAndroidChart:v3.1.0'
}
`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    folder: 'Manifest',
    fileName: 'AndroidManifest.xml',
    language: 'xml',
    summary: 'Registers all four FitTrack activities and configures the app theme.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <application
        android:allowBackup="true"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/Theme.FitTrack">

        <activity
            android:name=".ui.WorkoutHistoryActivity"
            android:exported="false" />

        <activity
            android:name=".ui.WeeklyProgressActivity"
            android:exported="false" />

        <activity
            android:name=".ui.AddWorkoutActivity"
            android:exported="false" />

        <activity
            android:name=".ui.MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

    </application>
</manifest>
`,
  },
  {
    path: 'app/src/main/java/com/fittrack/app/model/Workout.java',
    folder: 'Java / Model',
    fileName: 'Workout.java',
    language: 'java',
    summary: 'POJO data model representing one row in the SQLite workouts table.',
    content: `package com.fittrack.app.model;

public class Workout {
    private long id;
    private String name;
    private String type;
    private int durationMinutes;
    private int calories;
    private int steps;
    private String intensity;
    private String date; // YYYY-MM-DD
    private String notes;

    public Workout() {
    }

    public Workout(long id, String name, String type, int durationMinutes,
                   int calories, int steps, String intensity, String date, String notes) {
        this.id = id;
        this.name = name;
        this.type = type;
        this.durationMinutes = durationMinutes;
        this.calories = calories;
        this.steps = steps;
        this.intensity = intensity;
        this.date = date;
        this.notes = notes;
    }

    public long getId() { return id; }
    public void setId(long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public int getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(int durationMinutes) { this.durationMinutes = durationMinutes; }

    public int getCalories() { return calories; }
    public void setCalories(int calories) { this.calories = calories; }

    public int getSteps() { return steps; }
    public void setSteps(int steps) { this.steps = steps; }

    public String getIntensity() { return intensity; }
    public void setIntensity(String intensity) { this.intensity = intensity; }

    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
`,
  },
  {
    path: 'app/src/main/java/com/fittrack/app/db/DatabaseHelper.java',
    folder: 'Java / Database',
    fileName: 'DatabaseHelper.java',
    language: 'java',
    summary: 'Complete SQLiteOpenHelper with workouts & daily_steps tables, CRUD, and weekly summary queries.',
    content: `package com.fittrack.app.db;

import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;

import com.fittrack.app.model.Workout;

import java.util.ArrayList;
import java.util.List;

public class DatabaseHelper extends SQLiteOpenHelper {

    private static final String DATABASE_NAME = "fittrack.db";
    private static final int DATABASE_VERSION = 1;

    // Workouts table
    public static final String TABLE_WORKOUTS = "workouts";
    public static final String COL_ID = "id";
    public static final String COL_NAME = "exercise_name";
    public static final String COL_TYPE = "exercise_type";
    public static final String COL_DURATION = "duration_minutes";
    public static final String COL_CALORIES = "calories";
    public static final String COL_STEPS = "steps";
    public static final String COL_INTENSITY = "intensity";
    public static final String COL_DATE = "workout_date";
    public static final String COL_NOTES = "notes";

    // Daily manual steps table
    public static final String TABLE_STEPS = "daily_steps";
    public static final String COL_STEP_DATE = "step_date";
    public static final String COL_STEPS_COUNT = "steps_count";

    public DatabaseHelper(Context context) {
        super(context, DATABASE_NAME, null, DATABASE_VERSION);
    }

    @Override
    public void onCreate(SQLiteDatabase db) {
        String createWorkouts = "CREATE TABLE " + TABLE_WORKOUTS + " ("
                + COL_ID + " INTEGER PRIMARY KEY AUTOINCREMENT, "
                + COL_NAME + " TEXT NOT NULL, "
                + COL_TYPE + " TEXT NOT NULL, "
                + COL_DURATION + " INTEGER NOT NULL, "
                + COL_CALORIES + " INTEGER NOT NULL, "
                + COL_STEPS + " INTEGER DEFAULT 0, "
                + COL_INTENSITY + " TEXT DEFAULT 'Moderate', "
                + COL_DATE + " TEXT NOT NULL, "
                + COL_NOTES + " TEXT)";

        String createDailySteps = "CREATE TABLE " + TABLE_STEPS + " ("
                + COL_STEP_DATE + " TEXT PRIMARY KEY, "
                + COL_STEPS_COUNT + " INTEGER NOT NULL DEFAULT 0)";

        db.execSQL(createWorkouts);
        db.execSQL(createDailySteps);
    }

    @Override
    public void onUpgrade(SQLiteDatabase db, int oldVersion, int newVersion) {
        db.execSQL("DROP TABLE IF EXISTS " + TABLE_WORKOUTS);
        db.execSQL("DROP TABLE IF EXISTS " + TABLE_STEPS);
        onCreate(db);
    }

    public long insertWorkout(Workout workout) {
        SQLiteDatabase db = getWritableDatabase();
        ContentValues values = new ContentValues();
        values.put(COL_NAME, workout.getName());
        values.put(COL_TYPE, workout.getType());
        values.put(COL_DURATION, workout.getDurationMinutes());
        values.put(COL_CALORIES, workout.getCalories());
        values.put(COL_STEPS, workout.getSteps());
        values.put(COL_INTENSITY, workout.getIntensity());
        values.put(COL_DATE, workout.getDate());
        values.put(COL_NOTES, workout.getNotes());
        return db.insert(TABLE_WORKOUTS, null, values);
    }

    public int updateWorkout(Workout workout) {
        SQLiteDatabase db = getWritableDatabase();
        ContentValues values = new ContentValues();
        values.put(COL_NAME, workout.getName());
        values.put(COL_TYPE, workout.getType());
        values.put(COL_DURATION, workout.getDurationMinutes());
        values.put(COL_CALORIES, workout.getCalories());
        values.put(COL_STEPS, workout.getSteps());
        values.put(COL_INTENSITY, workout.getIntensity());
        values.put(COL_DATE, workout.getDate());
        values.put(COL_NOTES, workout.getNotes());
        return db.update(
                TABLE_WORKOUTS,
                values,
                COL_ID + " = ?",
                new String[]{String.valueOf(workout.getId())}
        );
    }

    public int deleteWorkout(long workoutId) {
        SQLiteDatabase db = getWritableDatabase();
        return db.delete(
                TABLE_WORKOUTS,
                COL_ID + " = ?",
                new String[]{String.valueOf(workoutId)}
        );
    }

    public List<Workout> getAllWorkouts(String typeFilter, String searchQuery) {
        List<Workout> result = new ArrayList<>();
        SQLiteDatabase db = getReadableDatabase();

        StringBuilder sql = new StringBuilder("SELECT * FROM " + TABLE_WORKOUTS + " WHERE 1=1");
        List<String> args = new ArrayList<>();

        if (typeFilter != null && !typeFilter.equals("All")) {
            sql.append(" AND ").append(COL_TYPE).append(" = ?");
            args.add(typeFilter);
        }
        if (searchQuery != null && !searchQuery.trim().isEmpty()) {
            sql.append(" AND ").append(COL_NAME).append(" LIKE ?");
            args.add("%" + searchQuery.trim() + "%");
        }
        sql.append(" ORDER BY ").append(COL_DATE).append(" DESC, ").append(COL_ID).append(" DESC");

        Cursor cursor = db.rawQuery(sql.toString(), args.toArray(new String[0]));
        if (cursor.moveToFirst()) {
            do {
                result.add(readWorkout(cursor));
            } while (cursor.moveToNext());
        }
        cursor.close();
        return result;
    }

    public Workout getWorkoutById(long id) {
        SQLiteDatabase db = getReadableDatabase();
        Cursor cursor = db.query(
                TABLE_WORKOUTS,
                null,
                COL_ID + " = ?",
                new String[]{String.valueOf(id)},
                null,
                null,
                null
        );
        Workout workout = null;
        if (cursor.moveToFirst()) {
            workout = readWorkout(cursor);
        }
        cursor.close();
        return workout;
    }

    public void addManualSteps(String date, int delta) {
        int current = getManualStepsForDate(date);
        int updated = Math.max(0, current + delta);
        SQLiteDatabase db = getWritableDatabase();
        ContentValues values = new ContentValues();
        values.put(COL_STEP_DATE, date);
        values.put(COL_STEPS_COUNT, updated);
        db.insertWithOnConflict(TABLE_STEPS, null, values, SQLiteDatabase.CONFLICT_REPLACE);
    }

    public int getManualStepsForDate(String date) {
        SQLiteDatabase db = getReadableDatabase();
        Cursor cursor = db.rawQuery(
                "SELECT " + COL_STEPS_COUNT + " FROM " + TABLE_STEPS + " WHERE " + COL_STEP_DATE + " = ?",
                new String[]{date}
        );
        int total = 0;
        if (cursor.moveToFirst()) {
            total = cursor.getInt(0);
        }
        cursor.close();
        return total;
    }

    public int getTotalStepsForDate(String date) {
        SQLiteDatabase db = getReadableDatabase();
        int manual = getManualStepsForDate(date);
        int workoutSteps = 0;
        Cursor cursor = db.rawQuery(
                "SELECT IFNULL(SUM(" + COL_STEPS + "), 0) FROM " + TABLE_WORKOUTS + " WHERE " + COL_DATE + " = ?",
                new String[]{date}
        );
        if (cursor.moveToFirst()) {
            workoutSteps = cursor.getInt(0);
        }
        cursor.close();
        return manual + workoutSteps;
    }

    public int getTotalCaloriesForDate(String date) {
        SQLiteDatabase db = getReadableDatabase();
        int workoutCalories = 0;
        Cursor cursor = db.rawQuery(
                "SELECT IFNULL(SUM(" + COL_CALORIES + "), 0) FROM " + TABLE_WORKOUTS + " WHERE " + COL_DATE + " = ?",
                new String[]{date}
        );
        if (cursor.moveToFirst()) {
            workoutCalories = cursor.getInt(0);
        }
        cursor.close();
        int stepCalories = Math.round(getManualStepsForDate(date) * 0.035f);
        return workoutCalories + stepCalories;
    }

    public int getTotalMinutesForDate(String date) {
        SQLiteDatabase db = getReadableDatabase();
        int minutes = 0;
        Cursor cursor = db.rawQuery(
                "SELECT IFNULL(SUM(" + COL_DURATION + "), 0) FROM " + TABLE_WORKOUTS + " WHERE " + COL_DATE + " = ?",
                new String[]{date}
        );
        if (cursor.moveToFirst()) {
            minutes = cursor.getInt(0);
        }
        cursor.close();
        return minutes;
    }

    public int getWorkoutCountForRange(String startDate, String endDate) {
        SQLiteDatabase db = getReadableDatabase();
        int count = 0;
        Cursor cursor = db.rawQuery(
                "SELECT COUNT(*) FROM " + TABLE_WORKOUTS + " WHERE " + COL_DATE + " BETWEEN ? AND ?",
                new String[]{startDate, endDate}
        );
        if (cursor.moveToFirst()) {
            count = cursor.getInt(0);
        }
        cursor.close();
        return count;
    }

    private Workout readWorkout(Cursor cursor) {
        return new Workout(
                cursor.getLong(cursor.getColumnIndexOrThrow(COL_ID)),
                cursor.getString(cursor.getColumnIndexOrThrow(COL_NAME)),
                cursor.getString(cursor.getColumnIndexOrThrow(COL_TYPE)),
                cursor.getInt(cursor.getColumnIndexOrThrow(COL_DURATION)),
                cursor.getInt(cursor.getColumnIndexOrThrow(COL_CALORIES)),
                cursor.getInt(cursor.getColumnIndexOrThrow(COL_STEPS)),
                cursor.getString(cursor.getColumnIndexOrThrow(COL_INTENSITY)),
                cursor.getString(cursor.getColumnIndexOrThrow(COL_DATE)),
                cursor.getString(cursor.getColumnIndexOrThrow(COL_NOTES))
        );
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/fittrack/app/adapter/WorkoutAdapter.java',
    folder: 'Java / Adapter',
    fileName: 'WorkoutAdapter.java',
    language: 'java',
    summary: 'RecyclerView adapter displaying workout entries with edit and delete actions.',
    content: `package com.fittrack.app.adapter;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageButton;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.fittrack.app.R;
import com.fittrack.app.model.Workout;

import java.util.List;

public class WorkoutAdapter extends RecyclerView.Adapter<WorkoutAdapter.WorkoutViewHolder> {

    public interface OnWorkoutActionListener {
        void onEdit(Workout workout);
        void onDelete(Workout workout);
    }

    private List<Workout> workouts;
    private final OnWorkoutActionListener listener;

    public WorkoutAdapter(List<Workout> workouts, OnWorkoutActionListener listener) {
        this.workouts = workouts;
        this.listener = listener;
    }

    public void updateList(List<Workout> updated) {
        this.workouts = updated;
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public WorkoutViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.item_workout, parent, false);
        return new WorkoutViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull WorkoutViewHolder holder, int position) {
        Workout w = workouts.get(position);
        holder.tvTitle.setText(w.getName());
        holder.tvMeta.setText(w.getType() + " · " + w.getDurationMinutes() + " min · " + w.getDate());
        holder.tvCalories.setText(w.getCalories() + " kcal");

        holder.btnEdit.setOnClickListener(v -> listener.onEdit(w));
        holder.btnDelete.setOnClickListener(v -> listener.onDelete(w));
    }

    @Override
    public int getItemCount() {
        return workouts == null ? 0 : workouts.size();
    }

    static class WorkoutViewHolder extends RecyclerView.ViewHolder {
        final TextView tvTitle;
        final TextView tvMeta;
        final TextView tvCalories;
        final ImageButton btnEdit;
        final ImageButton btnDelete;

        WorkoutViewHolder(@NonNull View itemView) {
            super(itemView);
            tvTitle = itemView.findViewById(R.id.tvWorkoutTitle);
            tvMeta = itemView.findViewById(R.id.tvWorkoutMeta);
            tvCalories = itemView.findViewById(R.id.tvWorkoutCalories);
            btnEdit = itemView.findViewById(R.id.btnEditWorkout);
            btnDelete = itemView.findViewById(R.id.btnDeleteWorkout);
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/fittrack/app/ui/MainActivity.java',
    folder: 'Java / Screens',
    fileName: 'MainActivity.java',
    language: 'java',
    summary: 'Home Dashboard displaying daily steps, calories burned, progress bars, quick +500 steps button, and navigation.',
    content: `package com.fittrack.app.ui;

import android.content.Intent;
import android.os.Bundle;
import android.widget.Button;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.fittrack.app.R;
import com.fittrack.app.adapter.WorkoutAdapter;
import com.fittrack.app.db.DatabaseHelper;
import com.fittrack.app.model.Workout;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.List;
import java.util.Locale;

public class MainActivity extends AppCompatActivity {

    private static final int DAILY_STEPS_GOAL = 10000;
    private static final int DAILY_CALORIES_GOAL = 600;
    private static final int DAILY_MINUTES_GOAL = 60;

    private DatabaseHelper db;
    private WorkoutAdapter adapter;

    private TextView tvStepsCount;
    private TextView tvCaloriesCount;
    private TextView tvMinutesCount;
    private ProgressBar progressSteps;
    private ProgressBar progressCalories;
    private ProgressBar progressMinutes;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        db = new DatabaseHelper(this);

        tvStepsCount = findViewById(R.id.tvStepsCount);
        tvCaloriesCount = findViewById(R.id.tvCaloriesCount);
        tvMinutesCount = findViewById(R.id.tvMinutesCount);
        progressSteps = findViewById(R.id.progressSteps);
        progressCalories = findViewById(R.id.progressCalories);
        progressMinutes = findViewById(R.id.progressMinutes);

        progressSteps.setMax(DAILY_STEPS_GOAL);
        progressCalories.setMax(DAILY_CALORIES_GOAL);
        progressMinutes.setMax(DAILY_MINUTES_GOAL);

        RecyclerView rvRecent = findViewById(R.id.rvRecentWorkouts);
        rvRecent.setLayoutManager(new LinearLayoutManager(this));
        adapter = new WorkoutAdapter(List.of(), new WorkoutAdapter.OnWorkoutActionListener() {
            @Override
            public void onEdit(Workout workout) {
                Intent intent = new Intent(MainActivity.this, AddWorkoutActivity.class);
                intent.putExtra("WORKOUT_ID", workout.getId());
                startActivity(intent);
            }

            @Override
            public void onDelete(Workout workout) {
                new AlertDialog.Builder(MainActivity.this)
                        .setTitle("Delete Workout")
                        .setMessage("Remove \"" + workout.getName() + "\"?")
                        .setPositiveButton("Delete", (d, w) -> {
                            db.deleteWorkout(workout.getId());
                            refreshDashboard();
                            Toast.makeText(MainActivity.this, "Workout deleted", Toast.LENGTH_SHORT).show();
                        })
                        .setNegativeButton("Cancel", null)
                        .show();
            }
        });
        rvRecent.setAdapter(adapter);

        Button btnAddSteps500 = findViewById(R.id.btnAddSteps500);
        Button btnLogWorkout = findViewById(R.id.btnLogWorkout);
        Button btnWeeklyProgress = findViewById(R.id.btnWeeklyProgress);
        Button btnHistory = findViewById(R.id.btnWorkoutHistory);

        btnAddSteps500.setOnClickListener(v -> {
            db.addManualSteps(getTodayDate(), 500);
            refreshDashboard();
        });

        btnLogWorkout.setOnClickListener(v ->
                startActivity(new Intent(this, AddWorkoutActivity.class)));

        btnWeeklyProgress.setOnClickListener(v ->
                startActivity(new Intent(this, WeeklyProgressActivity.class)));

        btnHistory.setOnClickListener(v ->
                startActivity(new Intent(this, WorkoutHistoryActivity.class)));
    }

    @Override
    protected void onResume() {
        super.onResume();
        refreshDashboard();
    }

    private void refreshDashboard() {
        String today = getTodayDate();
        int steps = db.getTotalStepsForDate(today);
        int calories = db.getTotalCaloriesForDate(today);
        int minutes = db.getTotalMinutesForDate(today);

        tvStepsCount.setText(String.format(Locale.US, "%,d / %,d steps", steps, DAILY_STEPS_GOAL));
        tvCaloriesCount.setText(String.format(Locale.US, "%,d / %,d kcal", calories, DAILY_CALORIES_GOAL));
        tvMinutesCount.setText(String.format(Locale.US, "%d / %d min", minutes, DAILY_MINUTES_GOAL));

        progressSteps.setProgress(Math.min(steps, DAILY_STEPS_GOAL));
        progressCalories.setProgress(Math.min(calories, DAILY_CALORIES_GOAL));
        progressMinutes.setProgress(Math.min(minutes, DAILY_MINUTES_GOAL));

        List<Workout> all = db.getAllWorkouts("All", "");
        adapter.updateList(all.size() > 5 ? all.subList(0, 5) : all);
    }

    private String getTodayDate() {
        return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/fittrack/app/ui/AddWorkoutActivity.java',
    folder: 'Java / Screens',
    fileName: 'AddWorkoutActivity.java',
    language: 'java',
    summary: 'Add or edit workout details with automatic calorie estimation, date picker, and SQLite persistence.',
    content: `package com.fittrack.app.ui;

import android.app.DatePickerDialog;
import android.os.Bundle;
import android.text.TextUtils;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.EditText;
import android.widget.Spinner;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.fittrack.app.R;
import com.fittrack.app.db.DatabaseHelper;
import com.fittrack.app.model.Workout;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Locale;

public class AddWorkoutActivity extends AppCompatActivity {

    private DatabaseHelper db;
    private long editingWorkoutId = -1L;

    private EditText etName;
    private Spinner spType;
    private EditText etDuration;
    private EditText etCalories;
    private EditText etSteps;
    private Spinner spIntensity;
    private EditText etDate;
    private EditText etNotes;

    private final String[] workoutTypes = {
            "Cardio", "Strength", "Cycling", "Yoga", "HIIT", "Walking", "Swimming"
    };
    private final String[] intensities = {"Light", "Moderate", "Vigorous"};

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_add_workout);

        db = new DatabaseHelper(this);

        etName = findViewById(R.id.etExerciseName);
        spType = findViewById(R.id.spExerciseType);
        etDuration = findViewById(R.id.etDuration);
        etCalories = findViewById(R.id.etCalories);
        etSteps = findViewById(R.id.etSteps);
        spIntensity = findViewById(R.id.spIntensity);
        etDate = findViewById(R.id.etDate);
        etNotes = findViewById(R.id.etNotes);

        spType.setAdapter(new ArrayAdapter<>(this,
                android.R.layout.simple_spinner_dropdown_item, workoutTypes));
        spIntensity.setAdapter(new ArrayAdapter<>(this,
                android.R.layout.simple_spinner_dropdown_item, intensities));
        spIntensity.setSelection(1);

        String today = new SimpleDateFormat("yyyy-MM-dd", Locale.US)
                .format(Calendar.getInstance().getTime());
        etDate.setText(today);
        etDate.setOnClickListener(v -> showDatePicker());

        editingWorkoutId = getIntent().getLongExtra("WORKOUT_ID", -1L);
        if (editingWorkoutId != -1L) {
            loadWorkoutForEdit(editingWorkoutId);
        }

        Button btnEstimate = findViewById(R.id.btnEstimateCalories);
        Button btnSave = findViewById(R.id.btnSaveWorkout);

        btnEstimate.setOnClickListener(v -> {
            int duration = parseIntSafe(etDuration.getText().toString(), 30);
            String type = spType.getSelectedItem().toString();
            String intensity = spIntensity.getSelectedItem().toString();
            etCalories.setText(String.valueOf(estimateCalories(type, duration, intensity)));
        });

        btnSave.setOnClickListener(v -> saveWorkout());
    }

    private void loadWorkoutForEdit(long id) {
        Workout existing = db.getWorkoutById(id);
        if (existing == null) return;
        etName.setText(existing.getName());
        etDuration.setText(String.valueOf(existing.getDurationMinutes()));
        etCalories.setText(String.valueOf(existing.getCalories()));
        etSteps.setText(String.valueOf(existing.getSteps()));
        etDate.setText(existing.getDate());
        etNotes.setText(existing.getNotes());
        setSpinnerValue(spType, workoutTypes, existing.getType());
        setSpinnerValue(spIntensity, intensities, existing.getIntensity());
    }

    private void saveWorkout() {
        String name = etName.getText().toString().trim();
        if (TextUtils.isEmpty(name)) {
            etName.setError("Please enter an exercise name");
            return;
        }

        String type = spType.getSelectedItem().toString();
        String intensity = spIntensity.getSelectedItem().toString();
        int duration = parseIntSafe(etDuration.getText().toString(), 0);
        if (duration <= 0) {
            etDuration.setError("Enter duration in minutes");
            return;
        }

        int calories = parseIntSafe(etCalories.getText().toString(),
                estimateCalories(type, duration, intensity));
        int steps = parseIntSafe(etSteps.getText().toString(), 0);
        String date = etDate.getText().toString().trim();
        String notes = etNotes.getText().toString().trim();

        Workout workout = new Workout(
                editingWorkoutId == -1L ? 0 : editingWorkoutId,
                name, type, duration, calories, steps, intensity, date, notes
        );

        if (editingWorkoutId == -1L) {
            db.insertWorkout(workout);
            Toast.makeText(this, "Workout saved to SQLite", Toast.LENGTH_SHORT).show();
        } else {
            db.updateWorkout(workout);
            Toast.makeText(this, "Workout updated", Toast.LENGTH_SHORT).show();
        }
        finish();
    }

    private int estimateCalories(String type, int minutes, String intensity) {
        double rate = 6.5;
        switch (type) {
            case "Cardio": rate = 10.2; break;
            case "Strength": rate = 6.8; break;
            case "Cycling": rate = 8.6; break;
            case "Yoga": rate = 3.6; break;
            case "HIIT": rate = 11.4; break;
            case "Walking": rate = 4.5; break;
            case "Swimming": rate = 9.2; break;
        }
        double mult = intensity.equals("Vigorous") ? 1.25 : intensity.equals("Light") ? 0.8 : 1.0;
        return (int) Math.round(minutes * rate * mult);
    }

    private void showDatePicker() {
        Calendar cal = Calendar.getInstance();
        new DatePickerDialog(this, (view, y, m, d) -> {
            String formatted = String.format(Locale.US, "%04d-%02d-%02d", y, m + 1, d);
            etDate.setText(formatted);
        }, cal.get(Calendar.YEAR), cal.get(Calendar.MONTH), cal.get(Calendar.DAY_OF_MONTH)).show();
    }

    private int parseIntSafe(String raw, int fallback) {
        try {
            return Integer.parseInt(raw.trim());
        } catch (NumberFormatException e) {
            return fallback;
        }
    }

    private void setSpinnerValue(Spinner spinner, String[] items, String value) {
        for (int i = 0; i < items.length; i++) {
            if (items[i].equalsIgnoreCase(value)) {
                spinner.setSelection(i);
                return;
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/fittrack/app/ui/WeeklyProgressActivity.java',
    folder: 'Java / Screens',
    fileName: 'WeeklyProgressActivity.java',
    language: 'java',
    summary: 'Weekly summary metrics and 7-day MPAndroidChart bar graph sourced from SQLite.',
    content: `package com.fittrack.app.ui;

import android.graphics.Color;
import android.os.Bundle;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

import com.fittrack.app.R;
import com.fittrack.app.db.DatabaseHelper;
import com.github.mikephil.charting.charts.BarChart;
import com.github.mikephil.charting.components.XAxis;
import com.github.mikephil.charting.data.BarData;
import com.github.mikephil.charting.data.BarDataSet;
import com.github.mikephil.charting.data.BarEntry;
import com.github.mikephil.charting.formatter.IndexAxisValueFormatter;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;
import java.util.Locale;

public class WeeklyProgressActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_weekly_progress);

        DatabaseHelper db = new DatabaseHelper(this);
        BarChart barChart = findViewById(R.id.barChartWeeklySteps);
        TextView tvTotalSteps = findViewById(R.id.tvWeeklyTotalSteps);
        TextView tvTotalCalories = findViewById(R.id.tvWeeklyTotalCalories);
        TextView tvTotalWorkouts = findViewById(R.id.tvWeeklyTotalWorkouts);

        SimpleDateFormat dbFormat = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
        SimpleDateFormat labelFormat = new SimpleDateFormat("EEE", Locale.US);

        List<BarEntry> entries = new ArrayList<>();
        List<String> labels = new ArrayList<>();
        int totalSteps = 0;
        int totalCalories = 0;
        String startDate = "";
        String endDate = "";

        for (int i = 6; i >= 0; i--) {
            Calendar cal = Calendar.getInstance();
            cal.add(Calendar.DAY_OF_YEAR, -i);
            String dateKey = dbFormat.format(cal.getTime());
            if (i == 6) startDate = dateKey;
            if (i == 0) endDate = dateKey;

            int daySteps = db.getTotalStepsForDate(dateKey);
            int dayCalories = db.getTotalCaloriesForDate(dateKey);
            totalSteps += daySteps;
            totalCalories += dayCalories;

            entries.add(new BarEntry(6 - i, daySteps));
            labels.add(labelFormat.format(cal.getTime()));
        }

        int workoutCount = db.getWorkoutCountForRange(startDate, endDate);

        tvTotalSteps.setText(String.format(Locale.US, "%,d steps", totalSteps));
        tvTotalCalories.setText(String.format(Locale.US, "%,d kcal", totalCalories));
        tvTotalWorkouts.setText(String.format(Locale.US, "%d workouts", workoutCount));

        BarDataSet dataSet = new BarDataSet(entries, "Daily Steps");
        dataSet.setColor(Color.parseColor("#0F9D6B"));
        dataSet.setValueTextSize(10f);

        BarData data = new BarData(dataSet);
        data.setBarWidth(0.55f);

        barChart.setData(data);
        barChart.getDescription().setEnabled(false);
        barChart.getAxisRight().setEnabled(false);
        XAxis xAxis = barChart.getXAxis();
        xAxis.setValueFormatter(new IndexAxisValueFormatter(labels));
        xAxis.setPosition(XAxis.XAxisPosition.BOTTOM);
        xAxis.setGranularity(1f);
        xAxis.setDrawGridLines(false);
        barChart.animateY(450);
        barChart.invalidate();
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/fittrack/app/ui/WorkoutHistoryActivity.java',
    folder: 'Java / Screens',
    fileName: 'WorkoutHistoryActivity.java',
    language: 'java',
    summary: 'Full workout log with live search, type filter spinner, edit navigation, and SQLite delete dialog.',
    content: `package com.fittrack.app.ui;

import android.content.Intent;
import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.view.View;
import android.widget.AdapterView;
import android.widget.ArrayAdapter;
import android.widget.EditText;
import android.widget.Spinner;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.fittrack.app.R;
import com.fittrack.app.adapter.WorkoutAdapter;
import com.fittrack.app.db.DatabaseHelper;
import com.fittrack.app.model.Workout;

import java.util.List;

public class WorkoutHistoryActivity extends AppCompatActivity {

    private DatabaseHelper db;
    private WorkoutAdapter adapter;
    private EditText etSearch;
    private Spinner spFilter;
    private TextView tvEmpty;

    private final String[] filters = {
            "All", "Cardio", "Strength", "Cycling", "Yoga", "HIIT", "Walking", "Swimming"
    };

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_workout_history);

        db = new DatabaseHelper(this);
        etSearch = findViewById(R.id.etSearchWorkouts);
        spFilter = findViewById(R.id.spFilterType);
        tvEmpty = findViewById(R.id.tvEmptyHistory);

        spFilter.setAdapter(new ArrayAdapter<>(this,
                android.R.layout.simple_spinner_dropdown_item, filters));

        RecyclerView rvHistory = findViewById(R.id.rvWorkoutHistory);
        rvHistory.setLayoutManager(new LinearLayoutManager(this));
        adapter = new WorkoutAdapter(List.of(), new WorkoutAdapter.OnWorkoutActionListener() {
            @Override
            public void onEdit(Workout workout) {
                Intent intent = new Intent(WorkoutHistoryActivity.this, AddWorkoutActivity.class);
                intent.putExtra("WORKOUT_ID", workout.getId());
                startActivity(intent);
            }

            @Override
            public void onDelete(Workout workout) {
                new AlertDialog.Builder(WorkoutHistoryActivity.this)
                        .setTitle("Delete Workout")
                        .setMessage("Delete \"" + workout.getName() + "\" from SQLite?")
                        .setPositiveButton("Delete", (dialog, which) -> {
                            db.deleteWorkout(workout.getId());
                            loadFilteredWorkouts();
                            Toast.makeText(WorkoutHistoryActivity.this, "Record deleted", Toast.LENGTH_SHORT).show();
                        })
                        .setNegativeButton("Cancel", null)
                        .show();
            }
        });
        rvHistory.setAdapter(adapter);

        etSearch.addTextChangedListener(new TextWatcher() {
            @Override public void beforeTextChanged(CharSequence s, int start, int count, int after) {}
            @Override public void onTextChanged(CharSequence s, int start, int before, int count) {
                loadFilteredWorkouts();
            }
            @Override public void afterTextChanged(Editable s) {}
        });

        spFilter.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            @Override
            public void onItemSelected(AdapterView<?> parent, View view, int pos, long id) {
                loadFilteredWorkouts();
            }
            @Override
            public void onNothingSelected(AdapterView<?> parent) {}
        });
    }

    @Override
    protected void onResume() {
        super.onResume();
        loadFilteredWorkouts();
    }

    private void loadFilteredWorkouts() {
        String type = spFilter.getSelectedItem().toString();
        String query = etSearch.getText().toString();
        List<Workout> list = db.getAllWorkouts(type, query);
        adapter.updateList(list);
        tvEmpty.setVisibility(list.isEmpty() ? View.VISIBLE : View.GONE);
    }
}
`,
  },
  {
    path: 'app/src/main/res/layout/activity_main.xml',
    folder: 'XML / Layouts',
    fileName: 'activity_main.xml',
    language: 'xml',
    summary: 'Home Dashboard layout with daily steps/calories/minutes progress bars and navigation buttons.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<ScrollView xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/fit_canvas">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="vertical"
        android:padding="20dp">

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="FitTrack"
            android:textColor="@color/fit_ink"
            android:textSize="28sp"
            android:textStyle="bold" />

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="4dp"
            android:text="Today's Activity Summary"
            android:textColor="@color/fit_muted"
            android:textSize="14sp" />

        <!-- Daily Progress Card -->
        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="20dp"
            android:background="@color/fit_surface"
            android:orientation="vertical"
            android:padding="16dp">

            <TextView
                android:id="@+id/tvStepsCount"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:text="0 / 10,000 steps"
                android:textColor="@color/fit_ink"
                android:textSize="15sp"
                android:textStyle="bold" />

            <ProgressBar
                android:id="@+id/progressSteps"
                style="?android:attr/progressBarStyleHorizontal"
                android:layout_width="match_parent"
                android:layout_height="10dp"
                android:layout_marginTop="6dp"
                android:progressTint="@color/fit_steps" />

            <TextView
                android:id="@+id/tvCaloriesCount"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_marginTop="16dp"
                android:text="0 / 600 kcal"
                android:textColor="@color/fit_ink"
                android:textSize="15sp"
                android:textStyle="bold" />

            <ProgressBar
                android:id="@+id/progressCalories"
                style="?android:attr/progressBarStyleHorizontal"
                android:layout_width="match_parent"
                android:layout_height="10dp"
                android:layout_marginTop="6dp"
                android:progressTint="@color/fit_coral" />

            <TextView
                android:id="@+id/tvMinutesCount"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_marginTop="16dp"
                android:text="0 / 60 min"
                android:textColor="@color/fit_ink"
                android:textSize="15sp"
                android:textStyle="bold" />

            <ProgressBar
                android:id="@+id/progressMinutes"
                style="?android:attr/progressBarStyleHorizontal"
                android:layout_width="match_parent"
                android:layout_height="10dp"
                android:layout_marginTop="6dp"
                android:progressTint="@color/fit_active" />
        </LinearLayout>

        <!-- Quick Actions -->
        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="16dp"
            android:orientation="horizontal">

            <Button
                android:id="@+id/btnAddSteps500"
                android:layout_width="0dp"
                android:layout_height="48dp"
                android:layout_marginEnd="6dp"
                android:layout_weight="1"
                android:backgroundTint="@color/fit_steps"
                android:text="+500 Steps"
                android:textColor="#FFFFFF" />

            <Button
                android:id="@+id/btnLogWorkout"
                android:layout_width="0dp"
                android:layout_height="48dp"
                android:layout_marginStart="6dp"
                android:layout_weight="1"
                android:backgroundTint="@color/fit_coral"
                android:text="Add Workout"
                android:textColor="#FFFFFF" />
        </LinearLayout>

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="8dp"
            android:orientation="horizontal">

            <Button
                android:id="@+id/btnWeeklyProgress"
                android:layout_width="0dp"
                android:layout_height="48dp"
                android:layout_marginEnd="6dp"
                android:layout_weight="1"
                android:text="Weekly Progress" />

            <Button
                android:id="@+id/btnWorkoutHistory"
                android:layout_width="0dp"
                android:layout_height="48dp"
                android:layout_marginStart="6dp"
                android:layout_weight="1"
                android:text="Workout History" />
        </LinearLayout>

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="24dp"
            android:text="Recent Workouts"
            android:textColor="@color/fit_ink"
            android:textSize="18sp"
            android:textStyle="bold" />

        <androidx.recyclerview.widget.RecyclerView
            android:id="@+id/rvRecentWorkouts"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="8dp"
            android:nestedScrollingEnabled="false" />

    </LinearLayout>
</ScrollView>
`,
  },
  {
    path: 'app/src/main/res/layout/activity_add_workout.xml',
    folder: 'XML / Layouts',
    fileName: 'activity_add_workout.xml',
    language: 'xml',
    summary: 'Add/Edit Workout form layout with exercise details, calorie estimator button, and date input.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<ScrollView xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/fit_canvas">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="vertical"
        android:padding="20dp">

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="Log Workout"
            android:textColor="@color/fit_ink"
            android:textSize="24sp"
            android:textStyle="bold" />

        <EditText
            android:id="@+id/etExerciseName"
            android:layout_width="match_parent"
            android:layout_height="48dp"
            android:layout_marginTop="16dp"
            android:hint="Exercise name (e.g., Morning 5K Run)"
            android:inputType="textCapWords" />

        <Spinner
            android:id="@+id/spExerciseType"
            android:layout_width="match_parent"
            android:layout_height="48dp"
            android:layout_marginTop="12dp" />

        <Spinner
            android:id="@+id/spIntensity"
            android:layout_width="match_parent"
            android:layout_height="48dp"
            android:layout_marginTop="12dp" />

        <EditText
            android:id="@+id/etDuration"
            android:layout_width="match_parent"
            android:layout_height="48dp"
            android:layout_marginTop="12dp"
            android:hint="Duration (minutes)"
            android:inputType="number" />

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="12dp"
            android:orientation="horizontal">

            <EditText
                android:id="@+id/etCalories"
                android:layout_width="0dp"
                android:layout_height="48dp"
                android:layout_weight="1"
                android:hint="Calories burned"
                android:inputType="number" />

            <Button
                android:id="@+id/btnEstimateCalories"
                android:layout_width="wrap_content"
                android:layout_height="48dp"
                android:layout_marginStart="8dp"
                android:text="Estimate" />
        </LinearLayout>

        <EditText
            android:id="@+id/etSteps"
            android:layout_width="match_parent"
            android:layout_height="48dp"
            android:layout_marginTop="12dp"
            android:hint="Steps contributed (optional)"
            android:inputType="number" />

        <EditText
            android:id="@+id/etDate"
            android:layout_width="match_parent"
            android:layout_height="48dp"
            android:layout_marginTop="12dp"
            android:focusable="false"
            android:hint="Date (YYYY-MM-DD)" />

        <EditText
            android:id="@+id/etNotes"
            android:layout_width="match_parent"
            android:layout_height="88dp"
            android:layout_marginTop="12dp"
            android:gravity="top"
            android:hint="Notes (optional)" />

        <Button
            android:id="@+id/btnSaveWorkout"
            android:layout_width="match_parent"
            android:layout_height="52dp"
            android:layout_marginTop="20dp"
            android:backgroundTint="@color/fit_coral"
            android:text="Save Workout"
            android:textColor="#FFFFFF" />
    </LinearLayout>
</ScrollView>
`,
  },
  {
    path: 'app/src/main/res/layout/activity_weekly_progress.xml',
    folder: 'XML / Layouts',
    fileName: 'activity_weekly_progress.xml',
    language: 'xml',
    summary: 'Weekly summary screen layout featuring total KPIs and MPAndroidChart BarChart.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/fit_canvas"
    android:orientation="vertical"
    android:padding="20dp">

    <TextView
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="Weekly Progress"
        android:textColor="@color/fit_ink"
        android:textSize="24sp"
        android:textStyle="bold" />

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="16dp"
        android:background="@color/fit_surface"
        android:orientation="vertical"
        android:padding="16dp">

        <TextView
            android:id="@+id/tvWeeklyTotalSteps"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="0 steps"
            android:textColor="@color/fit_steps"
            android:textSize="20sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/tvWeeklyTotalCalories"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="6dp"
            android:text="0 kcal"
            android:textColor="@color/fit_coral"
            android:textSize="16sp" />

        <TextView
            android:id="@+id/tvWeeklyTotalWorkouts"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="4dp"
            android:text="0 workouts"
            android:textColor="@color/fit_muted"
            android:textSize="14sp" />
    </LinearLayout>

    <com.github.mikephil.charting.charts.BarChart
        android:id="@+id/barChartWeeklySteps"
        android:layout_width="match_parent"
        android:layout_height="320dp"
        android:layout_marginTop="20dp" />

</LinearLayout>
`,
  },
  {
    path: 'app/src/main/res/layout/activity_workout_history.xml',
    folder: 'XML / Layouts',
    fileName: 'activity_workout_history.xml',
    language: 'xml',
    summary: 'Workout History layout with search bar, type filter spinner, and RecyclerView.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/fit_canvas"
    android:orientation="vertical"
    android:padding="20dp">

    <TextView
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="Workout History"
        android:textColor="@color/fit_ink"
        android:textSize="24sp"
        android:textStyle="bold" />

    <EditText
        android:id="@+id/etSearchWorkouts"
        android:layout_width="match_parent"
        android:layout_height="48dp"
        android:layout_marginTop="12dp"
        android:hint="Search workouts..." />

    <Spinner
        android:id="@+id/spFilterType"
        android:layout_width="match_parent"
        android:layout_height="48dp"
        android:layout_marginTop="8dp" />

    <TextView
        android:id="@+id/tvEmptyHistory"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="24dp"
        android:text="No workouts found."
        android:textColor="@color/fit_muted"
        android:visibility="gone" />

    <androidx.recyclerview.widget.RecyclerView
        android:id="@+id/rvWorkoutHistory"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_marginTop="12dp"
        android:layout_weight="1" />

</LinearLayout>
`,
  },
  {
    path: 'app/src/main/res/layout/item_workout.xml',
    folder: 'XML / Layouts',
    fileName: 'item_workout.xml',
    language: 'xml',
    summary: 'Single workout row card for RecyclerView with edit and delete buttons.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:layout_marginBottom="10dp"
    android:background="@color/fit_surface"
    android:gravity="center_vertical"
    android:orientation="horizontal"
    android:padding="14dp">

    <LinearLayout
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:layout_weight="1"
        android:orientation="vertical">

        <TextView
            android:id="@+id/tvWorkoutTitle"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:textColor="@color/fit_ink"
            android:textSize="16sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/tvWorkoutMeta"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="2dp"
            android:textColor="@color/fit_muted"
            android:textSize="13sp" />
    </LinearLayout>

    <TextView
        android:id="@+id/tvWorkoutCalories"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginEnd="10dp"
        android:textColor="@color/fit_coral"
        android:textSize="14sp"
        android:textStyle="bold" />

    <ImageButton
        android:id="@+id/btnEditWorkout"
        android:layout_width="40dp"
        android:layout_height="40dp"
        android:background="?attr/selectableItemBackgroundBorderless"
        android:contentDescription="Edit workout"
        android:src="@android:drawable/ic_menu_edit" />

    <ImageButton
        android:id="@+id/btnDeleteWorkout"
        android:layout_width="40dp"
        android:layout_height="40dp"
        android:background="?attr/selectableItemBackgroundBorderless"
        android:contentDescription="Delete workout"
        android:src="@android:drawable/ic_menu_delete" />
</LinearLayout>
`,
  },
  {
    path: 'app/src/main/res/values/colors.xml',
    folder: 'XML / Values',
    fileName: 'colors.xml',
    language: 'xml',
    summary: 'FitTrack color palette matching the web dashboard.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="fit_canvas">#F5F6F4</color>
    <color name="fit_surface">#FFFFFF</color>
    <color name="fit_ink">#121614</color>
    <color name="fit_muted">#5D6661</color>
    <color name="fit_coral">#E84E24</color>
    <color name="fit_steps">#0F9D6B</color>
    <color name="fit_active">#2563EB</color>
</resources>
`,
  },
  {
    path: 'app/src/main/res/values/strings.xml',
    folder: 'XML / Values',
    fileName: 'strings.xml',
    language: 'xml',
    summary: 'Localized string resources for FitTrack.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">FitTrack</string>
</resources>
`,
  },
];
