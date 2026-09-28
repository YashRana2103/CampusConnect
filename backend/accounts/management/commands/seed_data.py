import os
import urllib.request
from datetime import date, time, timedelta
from io import BytesIO
from PIL import Image, ImageDraw, ImageFont

from django.conf import settings
from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand
from django.utils import timezone

from accounts.models import User
from skills.models import Skill, UserSkill
from learning.models import LearningRequest, Session, SessionImage
from ratings.models import Rating
from messaging.models import Message
from notifications.models import Notification


# Palette definitions
COLORS = {
    "bg_dark": "#0f172a",
    "card_dark": "#1e293b",
    "border_dark": "#334155",
    "text_white": "#f8fafc",
    "text_muted": "#94a3b8",
    "primary": "#3b82f6",
    "primary_dark": "#1d4ed8",
    "accent_cyan": "#06b6d4",
    "accent_green": "#10b981",
    "accent_purple": "#8b5cf6",
    "accent_amber": "#f59e0b",
    "accent_rose": "#f43f5e",
}


def download_or_create_avatar(username, full_name, dept_code, bg_color, photo_url=None):
    """Downloads a photo from URL or generates a high-quality stylized avatar."""
    if photo_url:
        try:
            req = urllib.request.Request(
                photo_url,
                headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) CampusConnect/1.0"}
            )
            with urllib.request.urlopen(req, timeout=4) as response:
                img_data = response.read()
                img = Image.open(BytesIO(img_data)).convert("RGB")
                img = img.resize((300, 300), Image.Resampling.LANCZOS)
                buf = BytesIO()
                img.save(buf, format="JPEG", quality=90)
                return ContentFile(buf.getvalue(), name=f"{username}_avatar.jpg")
        except Exception:
            pass  # Fallback to generated avatar

    # High-quality generated avatar
    size = (300, 300)
    img = Image.new("RGB", size, color=bg_color)
    draw = ImageDraw.Draw(img)

    # Decorative background circles
    draw.ellipse((-50, -50, 150, 150), fill=None, outline="#ffffff22", width=3)
    draw.ellipse((180, 180, 350, 350), fill=None, outline="#ffffff15", width=4)
    draw.ellipse((50, 50, 250, 250), fill=None, outline="#ffffff33", width=2)

    # Inner circular badge
    draw.ellipse((40, 40, 260, 260), fill="#ffffff18")

    # Draw Initials
    initials = "".join([part[0].upper() for part in full_name.split() if part][:2])
    try:
        font_large = ImageFont.truetype("arial.ttf", 96)
        font_small = ImageFont.truetype("arial.ttf", 22)
    except Exception:
        font_large = ImageFont.load_default()
        font_small = ImageFont.load_default()

    draw.text((150, 130), initials, fill="#ffffff", font=font_large, anchor="mm")
    draw.text((150, 215), dept_code, fill="#ffffffcc", font=font_small, anchor="mm")

    buf = BytesIO()
    img.save(buf, format="JPEG", quality=90)
    return ContentFile(buf.getvalue(), name=f"{username}_avatar.jpg")


def generate_react_session_image():
    """Generates a clean React Component Architecture diagram."""
    width, height = 800, 520
    img = Image.new("RGB", (width, height), color="#0f172a")
    draw = ImageDraw.Draw(img)

    try:
        font_title = ImageFont.truetype("arial.ttf", 24)
        font_bold = ImageFont.truetype("arial.ttf", 18)
        font_normal = ImageFont.truetype("arial.ttf", 14)
        font_code = ImageFont.truetype("consola.ttf", 13)
    except Exception:
        font_title = font_bold = font_normal = font_code = ImageFont.load_default()

    # Top Header Banner
    draw.rectangle([(0, 0), (width, 60)], fill="#1e293b")
    draw.text((30, 30), "⚛️ React 19 State Management & Hook Lifecycle", fill="#38bdf8", font=font_title, anchor="lm")
    draw.text((770, 30), "CampusConnect Tutoring", fill="#94a3b8", font=font_normal, anchor="rm")

    # Root Node: <App />
    draw.rounded_rectangle([(300, 90), (500, 140)], radius=8, fill="#1e293b", outline="#38bdf8", width=2)
    draw.text((400, 115), "<App ContextProvider />", fill="#f8fafc", font=font_bold, anchor="mm")

    # Connector lines
    draw.line([(400, 140), (400, 175)], fill="#64748b", width=2)
    draw.line([(200, 175), (600, 175)], fill="#64748b", width=2)
    draw.line([(200, 175), (200, 210)], fill="#64748b", width=2)
    draw.line([(400, 175), (400, 210)], fill="#64748b", width=2)
    draw.line([(600, 175), (600, 210)], fill="#64748b", width=2)

    # Child Component 1: <SessionFeed />
    draw.rounded_rectangle([(100, 210), (300, 260)], radius=8, fill="#1e293b", outline="#818cf8", width=2)
    draw.text((200, 235), "<SessionFeed />", fill="#f8fafc", font=font_bold, anchor="mm")

    # Child Component 2: <UserProfile />
    draw.rounded_rectangle([(310, 210), (490, 260)], radius=8, fill="#1e293b", outline="#34d399", width=2)
    draw.text((400, 235), "<UserProfile />", fill="#f8fafc", font=font_bold, anchor="mm")

    # Child Component 3: <PhotoGallery />
    draw.rounded_rectangle([(500, 210), (700, 260)], radius=8, fill="#1e293b", outline="#fbbf24", width=2)
    draw.text((600, 235), "<PhotoGallery />", fill="#f8fafc", font=font_bold, anchor="mm")

    # Code Box at Bottom
    draw.rounded_rectangle([(40, 290), (760, 480)], radius=10, fill="#090d16", outline="#334155", width=2)
    draw.rectangle([(40, 290), (760, 325)], fill="#1e293b")
    draw.text((60, 307), "📄 useSessionState.jsx · Walkthrough Snippet", fill="#94a3b8", font=font_code, anchor="lm")

    code_lines = [
        "const [sessions, setSessions] = useState([]);",
        "const [loading, setLoading] = useState(true);",
        "",
        "useEffect(() => {",
        "  async function fetchPeerData() {",
        "    const response = await getMySessions();",
        "    setSessions(response.data);",
        "    setLoading(false);",
        "  }",
        "  fetchPeerData();",
        "}, []);"
    ]
    y = 345
    for line in code_lines:
        color = "#e2e8f0"
        if "useState" in line or "useEffect" in line:
            color = "#38bdf8"
        elif "const" in line or "async" in line or "await" in line:
            color = "#f472b6"
        elif "{" in line or "}" in line:
            color = "#fbbf24"
        draw.text((60, y), line, fill=color, font=font_code)
        y += 18

    buf = BytesIO()
    img.save(buf, format="JPEG", quality=92)
    return ContentFile(buf.getvalue(), name="react_state_diagram.jpg")


def generate_dijkstra_session_image():
    """Generates a whiteboard trace of Dijkstra's algorithm and graph nodes."""
    width, height = 800, 520
    img = Image.new("RGB", (width, height), color="#1e293b")
    draw = ImageDraw.Draw(img)

    try:
        font_title = ImageFont.truetype("arial.ttf", 22)
        font_bold = ImageFont.truetype("arial.ttf", 16)
        font_normal = ImageFont.truetype("arial.ttf", 13)
        font_code = ImageFont.truetype("consola.ttf", 13)
    except Exception:
        font_title = font_bold = font_normal = font_code = ImageFont.load_default()

    # Whiteboard Title
    draw.text((30, 25), "📊 Shortest Path Algorithm: Dijkstra + Min-Heap Priority Queue", fill="#f8fafc", font=font_title)
    draw.line([(30, 55), (770, 55)], fill="#475569", width=2)

    # Graph Nodes and Edges on Left side (x: 40 - 400)
    nodes = {
        "A": (90, 150),
        "B": (220, 100),
        "C": (220, 230),
        "D": (350, 120),
        "E": (350, 250),
    }
    edges = [
        ("A", "B", "4"),
        ("A", "C", "2"),
        ("B", "C", "1"),
        ("B", "D", "5"),
        ("C", "E", "8"),
        ("C", "D", "10"),
        ("D", "E", "2"),
    ]

    for u, v, w in edges:
        p1, p2 = nodes[u], nodes[v]
        draw.line([p1, p2], fill="#64748b", width=3)
        mid_x = (p1[0] + p2[0]) // 2 + 5
        mid_y = (p1[1] + p2[1]) // 2 - 10
        draw.text((mid_x, mid_y), w, fill="#fbbf24", font=font_bold)

    # Draw Highlighted Shortest Path A -> C -> B -> D -> E
    shortest_path_edges = [("A", "C"), ("C", "B"), ("B", "D"), ("D", "E")]
    for u, v in shortest_path_edges:
        p1, p2 = nodes[u], nodes[v]
        draw.line([p1, p2], fill="#34d399", width=4)

    for node_name, (nx, ny) in nodes.items():
        draw.ellipse([(nx - 24, ny - 24), (nx + 24, ny + 24)], fill="#0f172a", outline="#38bdf8", width=3)
        draw.text((nx, ny), node_name, fill="#ffffff", font=font_bold, anchor="mm")

    # Legend & Distances Table on Right Side (x: 440 - 760)
    draw.rounded_rectangle([(430, 80), (760, 480)], radius=10, fill="#0f172a", outline="#334155", width=2)
    draw.text((450, 105), "Priority Queue Step-by-Step", fill="#38bdf8", font=font_bold)

    table_data = [
        ("Step 1", "Pop A (0)", "Dist[A]=0"),
        ("Step 2", "Relax C (2), B (4)", "Dist[C]=2, Dist[B]=4"),
        ("Step 3", "Pop C (2)", "Relax B (3), E (10)"),
        ("Step 4", "Pop B (3)", "Relax D (8)"),
        ("Step 5", "Pop D (8)", "Relax E (10 -> 10)"),
        ("Step 6", "Pop E (10)", "Target reached!"),
    ]

    ty = 145
    for step, act, res in table_data:
        draw.text((450, ty), f"▶ {step}: {act}", fill="#f8fafc", font=font_normal)
        draw.text((470, ty + 20), f"↳ {res}", fill="#94a3b8", font=font_code)
        ty += 52

    # Bottom note
    draw.text((40, 475), "⚡ Final Shortest Path: A → C → B → D → E (Total Cost = 10)", fill="#34d399", font=font_bold)

    buf = BytesIO()
    img.save(buf, format="JPEG", quality=92)
    return ContentFile(buf.getvalue(), name="dijkstra_whiteboard.jpg")


def generate_pytorch_session_image():
    """Generates a deep learning convolutional neural network & loss curve diagram."""
    width, height = 800, 520
    img = Image.new("RGB", (width, height), color="#090d16")
    draw = ImageDraw.Draw(img)

    try:
        font_title = ImageFont.truetype("arial.ttf", 22)
        font_bold = ImageFont.truetype("arial.ttf", 16)
        font_normal = ImageFont.truetype("arial.ttf", 13)
        font_code = ImageFont.truetype("consola.ttf", 12)
    except Exception:
        font_title = font_bold = font_normal = font_code = ImageFont.load_default()

    draw.text((30, 25), "🧠 PyTorch Deep Learning: CNN Architecture & Epoch Loss", fill="#a855f7", font=font_title)
    draw.line([(30, 55), (770, 55)], fill="#1e293b", width=2)

    # Visual CNN Boxes
    layers = [
        ("Input Image", "3 x 224 x 224", "#3b82f6", (40, 100, 160, 240)),
        ("Conv2D + ReLU", "64 x 112 x 112", "#8b5cf6", (200, 110, 320, 230)),
        ("MaxPool", "64 x 56 x 56", "#ec4899", (360, 125, 460, 215)),
        ("Linear Dense", "10 Classes", "#10b981", (500, 140, 600, 200)),
    ]

    for name, shape, col, (x1, y1, x2, y2) in layers:
        draw.rounded_rectangle([(x1, y1), (x2, y2)], radius=8, fill="#1e293b", outline=col, width=2)
        draw.text(((x1 + x2) // 2, (y1 + y2) // 2 - 10), name, fill="#f8fafc", font=font_bold, anchor="mm")
        draw.text(((x1 + x2) // 2, (y1 + y2) // 2 + 15), shape, fill="#94a3b8", font=font_code, anchor="mm")

    # Arrows between layers
    draw.line([(160, 170), (200, 170)], fill="#64748b", width=3)
    draw.line([(320, 170), (360, 170)], fill="#64748b", width=3)
    draw.line([(460, 170), (500, 170)], fill="#64748b", width=3)

    # Loss Curve Plot on Bottom Half (x: 40 - 760, y: 280 - 480)
    draw.rounded_rectangle([(40, 280), (760, 480)], radius=10, fill="#1e293b", outline="#334155", width=2)
    draw.text((60, 300), "📈 Training Loss vs. Validation Loss (25 Epochs)", fill="#f8fafc", font=font_bold)

    # Plot axes
    origin_x, origin_y = 100, 450
    draw.line([(origin_x, 340), (origin_x, origin_y)], fill="#94a3b8", width=2)
    draw.line([(origin_x, origin_y), (720, origin_y)], fill="#94a3b8", width=2)
    draw.text((70, 340), "Loss", fill="#94a3b8", font=font_normal)
    draw.text((700, 455), "Epoch", fill="#94a3b8", font=font_normal)

    # Train Loss Curve (Purple)
    train_pts = [
        (100, 350), (160, 375), (220, 395), (280, 410), (340, 420),
        (400, 428), (460, 434), (520, 438), (580, 441), (640, 443), (700, 445)
    ]
    for i in range(len(train_pts) - 1):
        draw.line([train_pts[i], train_pts[i + 1]], fill="#a855f7", width=3)

    # Val Loss Curve (Cyan)
    val_pts = [
        (100, 360), (160, 385), (220, 402), (280, 415), (340, 423),
        (400, 427), (460, 431), (520, 434), (580, 436), (640, 438), (700, 440)
    ]
    for i in range(len(val_pts) - 1):
        draw.line([val_pts[i], val_pts[i + 1]], fill="#06b6d4", width=3)

    # Legend
    draw.line([(550, 305), (580, 305)], fill="#a855f7", width=3)
    draw.text((590, 300), "Train Loss", fill="#e2e8f0", font=font_normal)
    draw.line([(660, 305), (690, 305)], fill="#06b6d4", width=3)
    draw.text((700, 300), "Val Loss", fill="#e2e8f0", font=font_normal)

    buf = BytesIO()
    img.save(buf, format="JPEG", quality=92)
    return ContentFile(buf.getvalue(), name="pytorch_cnn_loss.jpg")


def generate_figma_session_image():
    """Generates a Figma UI/UX Design System canvas diagram."""
    width, height = 800, 520
    img = Image.new("RGB", (width, height), color="#1e1e1e")
    draw = ImageDraw.Draw(img)

    try:
        font_title = ImageFont.truetype("arial.ttf", 22)
        font_bold = ImageFont.truetype("arial.ttf", 16)
        font_normal = ImageFont.truetype("arial.ttf", 13)
        font_code = ImageFont.truetype("consola.ttf", 12)
    except Exception:
        font_title = font_bold = font_normal = font_code = ImageFont.load_default()

    # Figma Top Bar
    draw.rectangle([(0, 0), (width, 50)], fill="#2c2c2c")
    draw.text((25, 25), "🎨 Figma Design System · CampusConnect Component Kit", fill="#f8fafc", font=font_title, anchor="lm")
    draw.text((760, 25), "100% Zoom", fill="#a0a0a0", font=font_normal, anchor="rm")

    # Left Frame: Color Swatches & Tokens
    draw.rounded_rectangle([(30, 75), (380, 480)], radius=8, fill="#252525", outline="#3c3c3c", width=2)
    draw.text((50, 100), "Color Tokens & Themes", fill="#ffffff", font=font_bold)

    swatches = [
        ("Primary / Blue 600", "#3b82f6", "Hex: #3B82F6"),
        ("Success / Green 500", "#10b981", "Hex: #10B981"),
        ("Accent / Purple 500", "#8b5cf6", "Hex: #8B5CF6"),
        ("Warning / Amber 400", "#f59e0b", "Hex: #F59E0B"),
        ("Dark Canvas / Slate 900", "#0f172a", "Hex: #0F172A"),
    ]

    sy = 135
    for label, col, hex_code in swatches:
        draw.rounded_rectangle([(50, sy), (90, sy + 36)], radius=6, fill=col)
        draw.text((105, sy + 8), label, fill="#f8fafc", font=font_normal)
        draw.text((105, sy + 22), hex_code, fill="#888888", font=font_code)
        sy += 55

    # Right Frame: UI Component Variants & Auto-Layout
    draw.rounded_rectangle([(410, 75), (770, 480)], radius=8, fill="#252525", outline="#3c3c3c", width=2)
    draw.text((430, 100), "Interactive Button Variants (Auto-Layout)", fill="#ffffff", font=font_bold)

    # Primary Button Mockup
    draw.rounded_rectangle([(430, 140), (600, 185)], radius=8, fill="#3b82f6")
    draw.text((515, 162), "Book Session ↗", fill="#ffffff", font=font_bold, anchor="mm")
    draw.text((620, 162), "Primary / Default", fill="#888888", font=font_normal, anchor="lm")

    # Outline Button Mockup
    draw.rounded_rectangle([(430, 210), (600, 255)], radius=8, fill=None, outline="#3b82f6", width=2)
    draw.text((515, 232), "Send Message 💬", fill="#3b82f6", font=font_bold, anchor="mm")
    draw.text((620, 232), "Secondary / Outline", fill="#888888", font=font_normal, anchor="lm")

    # Completion / Success Button Mockup
    draw.rounded_rectangle([(430, 280), (600, 325)], radius=8, fill="#10b981")
    draw.text((515, 302), "Mark Complete ✓", fill="#ffffff", font=font_bold, anchor="mm")
    draw.text((620, 302), "Status / Success", fill="#888888", font=font_normal, anchor="lm")

    # Small Mobile Card Wireframe
    draw.rounded_rectangle([(430, 355), (740, 460)], radius=8, fill="#181818", outline="#4f46e5", width=1)
    draw.ellipse([(450, 375), (485, 410)], fill="#3b82f6")
    draw.text((500, 382), "Peer Profile Card", fill="#ffffff", font=font_bold)
    draw.text((500, 400), "Auto-Layout · 16px Padding · Radius 12px", fill="#38bdf8", font=font_code)

    buf = BytesIO()
    img.save(buf, format="JPEG", quality=92)
    return ContentFile(buf.getvalue(), name="figma_ui_design_system.jpg")


def generate_linux_session_image():
    """Generates a Linux Terminal Shell Automation screenshot."""
    width, height = 800, 520
    img = Image.new("RGB", (width, height), color="#0f172a")
    draw = ImageDraw.Draw(img)

    try:
        font_title = ImageFont.truetype("arial.ttf", 16)
        font_code = ImageFont.truetype("consola.ttf", 13)
    except Exception:
        font_title = font_code = ImageFont.load_default()

    # Terminal Window Header
    draw.rectangle([(0, 0), (width, 40)], fill="#1e293b")
    draw.ellipse([(20, 14), (32, 26)], fill="#ef4444")
    draw.ellipse([(38, 14), (50, 26)], fill="#f59e0b")
    draw.ellipse([(56, 14), (68, 26)], fill="#10b981")
    draw.text((400, 20), "bash · student@campus-dev: ~/scripts/automate_logs.sh", fill="#94a3b8", font=font_title, anchor="mm")

    # Terminal Content
    term_lines = [
        ("student@campus-dev:~$ ", "#38bdf8", "cat log_parser.sh", "#f8fafc"),
        ("", "", "#!/usr/bin/env bash", "#64748b"),
        ("", "", "set -euo pipefail", "#f43f5e"),
        ("", "", "", "#ffffff"),
        ("", "", "# Filter error logs and extract response times", "#64748b"),
        ("", "", 'LOG_FILE="/var/log/campusconnect/api.log"', "#fbbf24"),
        ("", "", "grep 'ERROR' \"$LOG_FILE\" | awk '{print $1, $2, $7}' > daily_errors.txt", "#34d399"),
        ("", "", "", "#ffffff"),
        ("student@campus-dev:~$ ", "#38bdf8", "./log_parser.sh --dry-run", "#f8fafc"),
        ("", "", "[INFO] Scanning 14,280 log entries...", "#94a3b8"),
        ("", "", "[OK] Found 3 warnings, 0 critical failures.", "#34d399"),
        ("", "", "[OUTPUT] Summary generated at ./daily_errors.txt (Size: 1.2 KB)", "#38bdf8"),
        ("", "", "", "#ffffff"),
        ("student@campus-dev:~$ ", "#38bdf8", "crontab -e", "#f8fafc"),
        ("", "", "# Scheduled daily at 02:00 AM", "#64748b"),
        ("", "", "0 2 * * * /home/student/scripts/log_parser.sh >> /var/log/cron.log 2>&1", "#fbbf24"),
        ("", "", "", "#ffffff"),
        ("student@campus-dev:~$ ", "#38bdf8", "echo \"Automation active!\" 🚀", "#34d399"),
    ]

    ty = 60
    for prefix, p_col, text, t_col in term_lines:
        if prefix and p_col:
            draw.text((30, ty), prefix, fill=p_col, font=font_code)
            offset = len(prefix) * 8
            if text and t_col:
                draw.text((30 + offset, ty), text, fill=t_col, font=font_code)
        elif text and t_col:
            draw.text((30, ty), text, fill=t_col, font=font_code)
        ty += 22

    buf = BytesIO()
    img.save(buf, format="JPEG", quality=92)
    return ContentFile(buf.getvalue(), name="linux_bash_terminal.jpg")


class Command(BaseCommand):
    help = "Seeds the database with realistic students, skills, requests, sessions, photos, reviews, messages, and notifications."

    def handle(self, *args, **options):
        self.stdout.write(self.style.NOTICE("🌱 Starting CampusConnect Database Seeding..."))

        # Create media directories if they don't exist
        os.makedirs(os.path.join(settings.MEDIA_ROOT, "avatars"), exist_ok=True)
        os.makedirs(os.path.join(settings.MEDIA_ROOT, "session_photos"), exist_ok=True)

        # 1. Global Skills Catalog
        skill_names = [
            "React.js",
            "Django & REST APIs",
            "Python",
            "Data Structures & Algorithms",
            "C++ & STL",
            "Dynamic Programming",
            "Machine Learning",
            "Deep Learning & PyTorch",
            "UI/UX Design & Figma",
            "Linux & Bash Scripting",
            "Web Security Basics",
            "Digital Electronics & IoT",
            "Database Systems & SQL",
            "Computer Networks",
            "Git & GitHub",
            "CAD & 3D Modeling",
        ]
        skills = {}
        for name in skill_names:
            skill_obj, _ = Skill.objects.get_or_create(name=name)
            skills[name] = skill_obj
        self.stdout.write(self.style.SUCCESS(f"✓ Ensured {len(skills)} global skills in catalog."))

        # 2. Realistic Student Users
        # High quality photo URLs with reliable fallbacks
        student_configs = [
            {
                "username": "yash.rana",
                "email": "yash.rana@iite.indusuni.ac.in",
                "first_name": "Yash",
                "last_name": "Rana",
                "department": "Computer Science & Engineering",
                "academic_year": 4,
                "bio": "Final-year CSE student passionate about Full-Stack Web Development, System Design, and Python Django. Love peer tutoring and breaking down complex algorithms into simple visual concepts.",
                "bg_color": "#1e40af",
                "photo_url": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
                "teaches": [("React.js", "ADVANCED"), ("Django & REST APIs", "ADVANCED"), ("Python", "ADVANCED"), ("Data Structures & Algorithms", "INTERMEDIATE")],
                "learns": ["Machine Learning", "Deep Learning & PyTorch", "Linux & Bash Scripting"]
            },
            {
                "username": "aarav.patel",
                "email": "aarav.patel@iite.indusuni.ac.in",
                "first_name": "Aarav",
                "last_name": "Patel",
                "department": "Information Technology",
                "academic_year": 3,
                "bio": "Competitive programmer and backend enthusiast. 5-star on CodeChef. Happy to help with Graph Algorithms, Dynamic Programming, and C++ STL.",
                "bg_color": "#065f46",
                "photo_url": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80",
                "teaches": [("C++ & STL", "ADVANCED"), ("Data Structures & Algorithms", "ADVANCED"), ("Dynamic Programming", "ADVANCED"), ("Git & GitHub", "INTERMEDIATE")],
                "learns": ["React.js", "UI/UX Design & Figma"]
            },
            {
                "username": "priya.sharma",
                "email": "priya.sharma@iite.indusuni.ac.in",
                "first_name": "Priya",
                "last_name": "Sharma",
                "department": "AI & Data Science",
                "academic_year": 3,
                "bio": "AI/ML researcher and data science nerd. Experienced with PyTorch, Pandas, Computer Vision, and Linear Algebra. Let's conquer machine learning together!",
                "bg_color": "#6b21a8",
                "photo_url": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&auto=format&fit=crop&q=80",
                "teaches": [("Machine Learning", "ADVANCED"), ("Deep Learning & PyTorch", "INTERMEDIATE"), ("Python", "ADVANCED"), ("Database Systems & SQL", "INTERMEDIATE")],
                "learns": ["Django & REST APIs", "Web Security Basics"]
            },
            {
                "username": "rohan.mehta",
                "email": "rohan.mehta@iite.indusuni.ac.in",
                "first_name": "Rohan",
                "last_name": "Mehta",
                "department": "Electronics & Communication",
                "academic_year": 2,
                "bio": "Embedded systems and IoT hobbyist. Currently learning web development and microcontrollers (ESP32 / Arduino). Always excited to collaborate on hardware-software projects.",
                "bg_color": "#9a3412",
                "photo_url": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80",
                "teaches": [("Digital Electronics & IoT", "ADVANCED"), ("C++ & STL", "BEGINNER")],
                "learns": ["React.js", "Django & REST APIs", "UI/UX Design & Figma"]
            },
            {
                "username": "ananya.verma",
                "email": "ananya.verma@iite.indusuni.ac.in",
                "first_name": "Ananya",
                "last_name": "Verma",
                "department": "Computer Science & Engineering",
                "academic_year": 3,
                "bio": "UI/UX Designer and Frontend developer. I obsess over Figma wireframes, accessibility, Tailwind CSS, and user research. Happy to review design portfolios and critique mockups.",
                "bg_color": "#9d174d",
                "photo_url": "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&auto=format&fit=crop&q=80",
                "teaches": [("UI/UX Design & Figma", "ADVANCED"), ("Git & GitHub", "ADVANCED")],
                "learns": ["Data Structures & Algorithms", "Django & REST APIs"]
            },
            {
                "username": "dev.joshi",
                "email": "dev.joshi@iite.indusuni.ac.in",
                "first_name": "Dev",
                "last_name": "Joshi",
                "department": "Cyber Security",
                "academic_year": 4,
                "bio": "Cybersecurity enthusiast, CTF player, and Linux power user. Familiar with Web App Pentesting, Network Security, and Cryptography.",
                "bg_color": "#155e75",
                "photo_url": "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&auto=format&fit=crop&q=80",
                "teaches": [("Linux & Bash Scripting", "ADVANCED"), ("Web Security Basics", "INTERMEDIATE"), ("Computer Networks", "ADVANCED")],
                "learns": ["Deep Learning & PyTorch", "UI/UX Design & Figma"]
            },
            {
                "username": "sneha.desai",
                "email": "sneha.desai@iite.indusuni.ac.in",
                "first_name": "Sneha",
                "last_name": "Desai",
                "department": "Mechanical Engineering",
                "academic_year": 2,
                "bio": "Robotics and CAD enthusiast transitioning into software automation and robotics algorithms (ROS, Python).",
                "bg_color": "#854d0e",
                "photo_url": "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400&auto=format&fit=crop&q=80",
                "teaches": [("CAD & 3D Modeling", "ADVANCED")],
                "learns": ["Python", "Machine Learning", "Git & GitHub"]
            },
        ]

        users = {}
        for cfg in student_configs:
            user, created = User.objects.get_or_create(
                username=cfg["username"],
                defaults={
                    "email": cfg["email"],
                    "first_name": cfg["first_name"],
                    "last_name": cfg["last_name"],
                    "department": cfg["department"],
                    "academic_year": cfg["academic_year"],
                    "bio": cfg["bio"],
                }
            )
            # Standardize password for testing
            user.set_password("indus1234")
            user.department = cfg["department"]
            user.academic_year = cfg["academic_year"]
            user.bio = cfg["bio"]
            user.first_name = cfg["first_name"]
            user.last_name = cfg["last_name"]

            # Avatar setup
            if not user.avatar:
                avatar_file = download_or_create_avatar(
                    username=cfg["username"],
                    full_name=f"{cfg['first_name']} {cfg['last_name']}",
                    dept_code=cfg["department"].split()[0],
                    bg_color=cfg["bg_color"],
                    photo_url=cfg["photo_url"],
                )
                user.avatar.save(f"{cfg['username']}_avatar.jpg", avatar_file, save=False)

            user.save()
            users[cfg["username"]] = user

            # Attach UserSkills
            for skill_name, level in cfg["teaches"]:
                UserSkill.objects.get_or_create(
                    user=user,
                    skill=skills[skill_name],
                    type=UserSkill.SkillType.CAN_TEACH,
                    defaults={"level": level}
                )
            for skill_name in cfg["learns"]:
                UserSkill.objects.get_or_create(
                    user=user,
                    skill=skills[skill_name],
                    type=UserSkill.SkillType.WANT_TO_LEARN,
                )

        self.stdout.write(self.style.SUCCESS(f"✓ Created/Updated {len(users)} student profiles with avatars and skills."))

        # 3. Learning Requests, Sessions, Photos & Ratings
        today = date.today()

        # --- COMPLETED SESSIONS ---

        # Completed Session 1: Yash (Mentor) teaching Rohan (Learner) React.js
        req1, _ = LearningRequest.objects.get_or_create(
            learner=users["rohan.mehta"],
            mentor=users["yash.rana"],
            skill=skills["React.js"],
            defaults={
                "message": "Hey Yash! Building an IoT sensor web dashboard and struggling to structure React state and props flow. Would love a 45-min walkthrough.",
                "preferred_duration_minutes": 45,
                "preferred_date": today - timedelta(days=5),
                "preferred_location": "Google Meet",
                "status": LearningRequest.Status.ACCEPTED,
            }
        )
        session1, _ = Session.objects.get_or_create(
            request=req1,
            defaults={
                "scheduled_date": today - timedelta(days=4),
                "scheduled_time": time(16, 30),
                "mode": Session.Mode.GOOGLE_MEET,
                "location_or_link": "https://meet.google.com/cmp-tut-react",
                "status": Session.Status.COMPLETED,
            }
        )
        if not session1.images.exists():
            img1 = generate_react_session_image()
            SessionImage.objects.create(
                session=session1,
                uploaded_by=users["yash.rana"],
                image=img1,
                caption="React 19 Component Hierarchy & State management diagram from our session."
            )
        Rating.objects.get_or_create(
            session=session1,
            defaults={
                "stars": 5,
                "comment": "Yash explained useState, useEffect, and component lifting so clearly! We built a working IoT telemetry widget in 45 mins. Super patient mentor."
            }
        )

        # Completed Session 2: Aarav (Mentor) teaching Yash (Learner) DSA (Dijkstra's Algorithm)
        req2, _ = LearningRequest.objects.get_or_create(
            learner=users["yash.rana"],
            mentor=users["aarav.patel"],
            skill=skills["Data Structures & Algorithms"],
            defaults={
                "message": "Hi Aarav, need a deep dive into Dijkstra and Bellman-Ford graph algorithms for upcoming coding rounds.",
                "preferred_duration_minutes": 60,
                "preferred_date": today - timedelta(days=7),
                "preferred_location": "Library Room 204",
                "status": LearningRequest.Status.ACCEPTED,
            }
        )
        session2, _ = Session.objects.get_or_create(
            request=req2,
            defaults={
                "scheduled_date": today - timedelta(days=6),
                "scheduled_time": time(15, 0),
                "mode": Session.Mode.IN_PERSON,
                "location_or_link": "Indus Central Library - Discussion Room 204",
                "status": Session.Status.COMPLETED,
            }
        )
        if not session2.images.exists():
            img2 = generate_dijkstra_session_image()
            SessionImage.objects.create(
                session=session2,
                uploaded_by=users["aarav.patel"],
                image=img2,
                caption="Whiteboard trace of Dijkstra's algorithm with priority queue relaxation steps."
            )
        Rating.objects.get_or_create(
            session=session2,
            defaults={
                "stars": 5,
                "comment": "Aarav knows CP inside out. He walked me through graph edge cases and how to use min-heaps efficiently in C++ & Python. Highly recommended!"
            }
        )

        # Completed Session 3: Priya (Mentor) teaching Dev (Learner) Deep Learning & PyTorch
        req3, _ = LearningRequest.objects.get_or_create(
            learner=users["dev.joshi"],
            mentor=users["priya.sharma"],
            skill=skills["Deep Learning & PyTorch"],
            defaults={
                "message": "Hey Priya, working on an anomaly detection neural net and need help structuring PyTorch CNN training loops and loss calculation.",
                "preferred_duration_minutes": 60,
                "preferred_date": today - timedelta(days=3),
                "preferred_location": "Google Meet",
                "status": LearningRequest.Status.ACCEPTED,
            }
        )
        session3, _ = Session.objects.get_or_create(
            request=req3,
            defaults={
                "scheduled_date": today - timedelta(days=2),
                "scheduled_time": time(17, 0),
                "mode": Session.Mode.GOOGLE_MEET,
                "location_or_link": "https://meet.google.com/priya-pytorch-deepdive",
                "status": Session.Status.COMPLETED,
            }
        )
        if not session3.images.exists():
            img3 = generate_pytorch_session_image()
            SessionImage.objects.create(
                session=session3,
                uploaded_by=users["priya.sharma"],
                image=img3,
                caption="Convolutional Feature Map architecture and loss curve graph plotted during training."
            )
        Rating.objects.get_or_create(
            session=session3,
            defaults={
                "stars": 5,
                "comment": "Priya broke down backpropagation, tensor shapes, and convolution filters visually. Excellent code examples and explanation!"
            }
        )

        # Completed Session 4: Ananya (Mentor) teaching Rohan (Learner) UI/UX Design & Figma
        req4, _ = LearningRequest.objects.get_or_create(
            learner=users["rohan.mehta"],
            mentor=users["ananya.verma"],
            skill=skills["UI/UX Design & Figma"],
            defaults={
                "message": "Hi Ananya! Could you teach me how to create auto-layout components and a clean color token palette in Figma for my project?",
                "preferred_duration_minutes": 45,
                "preferred_date": today - timedelta(days=9),
                "preferred_location": "Design Studio Lab 3",
                "status": LearningRequest.Status.ACCEPTED,
            }
        )
        session4, _ = Session.objects.get_or_create(
            request=req4,
            defaults={
                "scheduled_date": today - timedelta(days=8),
                "scheduled_time": time(14, 0),
                "mode": Session.Mode.IN_PERSON,
                "location_or_link": "Design Studio Lab 3 (Engineering Block B)",
                "status": Session.Status.COMPLETED,
            }
        )
        if not session4.images.exists():
            img4 = generate_figma_session_image()
            SessionImage.objects.create(
                session=session4,
                uploaded_by=users["ananya.verma"],
                image=img4,
                caption="Figma design system board showing auto-layout button components and color tokens."
            )
        Rating.objects.get_or_create(
            session=session4,
            defaults={
                "stars": 5,
                "comment": "Ananya is a design wizard! In 45 minutes she helped me turn an ugly UI into a sleek, accessible modern interface. 10/10 mentor."
            }
        )

        # Completed Session 5: Dev (Mentor) teaching Aarav (Learner) Linux & Bash Scripting
        req5, _ = LearningRequest.objects.get_or_create(
            learner=users["aarav.patel"],
            mentor=users["dev.joshi"],
            skill=skills["Linux & Bash Scripting"],
            defaults={
                "message": "Hey Dev, want to automate our test runner and server log scraping with bash pipelines and cron jobs.",
                "preferred_duration_minutes": 45,
                "preferred_date": today - timedelta(days=12),
                "preferred_location": "Discord",
                "status": LearningRequest.Status.ACCEPTED,
            }
        )
        session5, _ = Session.objects.get_or_create(
            request=req5,
            defaults={
                "scheduled_date": today - timedelta(days=11),
                "scheduled_time": time(18, 0),
                "mode": Session.Mode.DISCORD,
                "location_or_link": "https://discord.gg/campus-linux-lab",
                "status": Session.Status.COMPLETED,
            }
        )
        if not session5.images.exists():
            img5 = generate_linux_session_image()
            SessionImage.objects.create(
                session=session5,
                uploaded_by=users["dev.joshi"],
                image=img5,
                caption="Terminal script walkthrough for automated log parsing, awk extraction, and cron scheduling."
            )
        Rating.objects.get_or_create(
            session=session5,
            defaults={
                "stars": 4,
                "comment": "Great session on bash scripting, pipes, and regex. Really helped speed up my competitive programming local testing pipeline."
            }
        )

        # --- UPCOMING SESSIONS ---

        # Upcoming Session 1: Yash (Mentor) teaching Sneha (Learner) Python
        req_up1, _ = LearningRequest.objects.get_or_create(
            learner=users["sneha.desai"],
            mentor=users["yash.rana"],
            skill=skills["Python"],
            defaults={
                "message": "Hi Yash, I'm a mechanical student learning Python scripting for kinematic equations and data processing. Looking for guidance on OOP and modules.",
                "preferred_duration_minutes": 60,
                "preferred_date": today + timedelta(days=1),
                "preferred_location": "Student Central Cafe",
                "status": LearningRequest.Status.ACCEPTED,
            }
        )
        Session.objects.get_or_create(
            request=req_up1,
            defaults={
                "scheduled_date": today + timedelta(days=1),
                "scheduled_time": time(16, 0),
                "mode": Session.Mode.IN_PERSON,
                "location_or_link": "Campus Student Central Cafe (Near Canteen)",
                "status": Session.Status.UPCOMING,
            }
        )

        # Upcoming Session 2: Priya (Mentor) teaching Yash (Learner) Machine Learning
        req_up2, _ = LearningRequest.objects.get_or_create(
            learner=users["yash.rana"],
            mentor=users["priya.sharma"],
            skill=skills["Machine Learning"],
            defaults={
                "message": "Hi Priya! I'd love your help reviewing Scikit-Learn regression pipelines and cross-validation techniques for my final-year project.",
                "preferred_duration_minutes": 60,
                "preferred_date": today + timedelta(days=3),
                "preferred_location": "Google Meet",
                "status": LearningRequest.Status.ACCEPTED,
            }
        )
        Session.objects.get_or_create(
            request=req_up2,
            defaults={
                "scheduled_date": today + timedelta(days=3),
                "scheduled_time": time(17, 30),
                "mode": Session.Mode.GOOGLE_MEET,
                "location_or_link": "https://meet.google.com/ml-review-session",
                "status": Session.Status.UPCOMING,
            }
        )

        # Upcoming Session 3: Aarav (Mentor) teaching Ananya (Learner) DSA
        req_up3, _ = LearningRequest.objects.get_or_create(
            learner=users["ananya.verma"],
            mentor=users["aarav.patel"],
            skill=skills["Data Structures & Algorithms"],
            defaults={
                "message": "Hi Aarav, preparing for summer technical internship interviews. Can we cover Binary Trees and Breadth-First Search traversals?",
                "preferred_duration_minutes": 45,
                "preferred_date": today + timedelta(days=4),
                "preferred_location": "Indus Library 2nd Floor",
                "status": LearningRequest.Status.ACCEPTED,
            }
        )
        Session.objects.get_or_create(
            request=req_up3,
            defaults={
                "scheduled_date": today + timedelta(days=4),
                "scheduled_time": time(15, 30),
                "mode": Session.Mode.IN_PERSON,
                "location_or_link": "Indus Central Library - 2nd Floor Study Tables",
                "status": Session.Status.UPCOMING,
            }
        )

        # --- PENDING REQUESTS ---
        LearningRequest.objects.get_or_create(
            learner=users["sneha.desai"],
            mentor=users["priya.sharma"],
            skill=skills["Machine Learning"],
            defaults={
                "message": "Hello Priya! Working on a robotics sensor project and need help understanding time-series classification models. Let me know if you have time this week!",
                "preferred_duration_minutes": 45,
                "preferred_date": today + timedelta(days=5),
                "preferred_location": "Google Meet",
                "status": LearningRequest.Status.PENDING,
            }
        )
        LearningRequest.objects.get_or_create(
            learner=users["rohan.mehta"],
            mentor=users["yash.rana"],
            skill=skills["Django & REST APIs"],
            defaults={
                "message": "Hey Yash! Following up after our React session. I'm now trying to build Django REST API views with Token authentication for my IoT backend. Would love to book another session.",
                "preferred_duration_minutes": 60,
                "preferred_date": today + timedelta(days=6),
                "preferred_location": "Google Meet or In-Person",
                "status": LearningRequest.Status.PENDING,
            }
        )
        LearningRequest.objects.get_or_create(
            learner=users["dev.joshi"],
            mentor=users["ananya.verma"],
            skill=skills["UI/UX Design & Figma"],
            defaults={
                "message": "Hi Ananya! I designed a terminal security dashboard mockup and would appreciate your feedback on visual hierarchy and contrast.",
                "preferred_duration_minutes": 30,
                "preferred_date": today + timedelta(days=7),
                "preferred_location": "Design Lab",
                "status": LearningRequest.Status.PENDING,
            }
        )

        self.stdout.write(self.style.SUCCESS("✓ Created 5 completed sessions (with photos & ratings), 3 upcoming sessions, and 3 pending requests."))

        # 4. Realistic Real-Time Direct Message Conversations
        conversations = [
            # Yash Rana <-> Rohan Mehta
            (
                users["rohan.mehta"], users["yash.rana"],
                "Hey Yash! Thanks for accepting my React tutoring request. Should I have Node.js and Vite installed before our call?"
            ),
            (
                users["yash.rana"], users["rohan.mehta"],
                "Hey Rohan! Yes, having Node 20+ and a clean Vite React starter template ready will save us a lot of time. Here is the repo we'll reference: github.com/vitejs/vite"
            ),
            (
                users["rohan.mehta"], users["yash.rana"],
                "Awesome, all installed! See you at 4:30 PM on Google Meet."
            ),
            (
                users["yash.rana"], users["rohan.mehta"],
                "Great session today! I uploaded our state diagram photo to the session card so you can review the component lifecycle whenever you need it."
            ),
            (
                users["rohan.mehta"], users["yash.rana"],
                "Just saw the photo on the session page, it's super clear! Left a 5-star review. Also sent a new request for Django REST APIs!"
            ),

            # Yash Rana <-> Aarav Patel
            (
                users["yash.rana"], users["aarav.patel"],
                "Hey Aarav, are you free to discuss Dijkstra's algorithm today at the library?"
            ),
            (
                users["aarav.patel"], users["yash.rana"],
                "Yes! I'm already in Discussion Room 204. Bring your laptop and we can whiteboard the priority queue logic on the glass board."
            ),
            (
                users["yash.rana"], users["aarav.patel"],
                "On my way now!"
            ),

            # Priya Sharma <-> Dev Joshi
            (
                users["dev.joshi"], users["priya.sharma"],
                "Hi Priya! Quick question before our PyTorch session: do I need a CUDA GPU or will Google Colab CPU be enough?"
            ),
            (
                users["priya.sharma"], users["dev.joshi"],
                "Free Colab T4 GPU is more than enough for the CNN models we will train! I'll share the Colab notebook link right at the start."
            ),
            (
                users["dev.joshi"], users["priya.sharma"],
                "Perfect! Excited for the walkthrough."
            ),

            # Ananya Verma <-> Rohan Mehta
            (
                users["rohan.mehta"], users["ananya.verma"],
                "Hi Ananya, what Figma plugins do you recommend for icons and color palettes?"
            ),
            (
                users["ananya.verma"], users["rohan.mehta"],
                "Definitely check out 'Lucide Icons' and 'Coolors Palette Generator'! They integrate directly into Figma canvas and make designing 10x faster."
            ),
        ]

        msg_count = 0
        for sender, recipient, body in conversations:
            Message.objects.create(
                sender=sender,
                recipient=recipient,
                body=body,
                is_read=True
            )
            msg_count += 1

        self.stdout.write(self.style.SUCCESS(f"✓ Created {msg_count} realistic direct messages across 4 student conversation threads."))

        # 5. In-App Notifications
        notifications_data = [
            (users["yash.rana"], Notification.Type.REQUEST_RECEIVED, "Rohan Mehta sent you a learning request for Django & REST APIs."),
            (users["yash.rana"], Notification.Type.SESSION_COMPLETED, "Your React.js session with Rohan Mehta was marked completed."),
            (users["yash.rana"], Notification.Type.REQUEST_ACCEPTED, "Priya Sharma accepted your Machine Learning session request."),
            (users["rohan.mehta"], Notification.Type.REQUEST_ACCEPTED, "Yash Rana accepted your React.js session request."),
            (users["rohan.mehta"], Notification.Type.MESSAGE_RECEIVED, "New message from Ananya Verma about Figma design resources."),
            (users["priya.sharma"], Notification.Type.REQUEST_RECEIVED, "Sneha Desai sent you a learning request for Machine Learning."),
            (users["aarav.patel"], Notification.Type.SESSION_COMPLETED, "Yash Rana rated your Data Structures & Algorithms session 5 stars!"),
            (users["ananya.verma"], Notification.Type.REQUEST_RECEIVED, "Dev Joshi sent you a learning request for UI/UX Design & Figma."),
            (users["dev.joshi"], Notification.Type.SESSION_COMPLETED, "Priya Sharma uploaded a session photo for Deep Learning & PyTorch."),
            (users["sneha.desai"], Notification.Type.REQUEST_ACCEPTED, "Yash Rana accepted your Python learning request for tomorrow."),
        ]

        for user_obj, notif_type, msg in notifications_data:
            Notification.objects.create(
                user=user_obj,
                type=notif_type,
                message=msg,
                is_read=False
            )

        self.stdout.write(self.style.SUCCESS(f"✓ Generated {len(notifications_data)} active in-app notifications."))
        self.stdout.write(self.style.SUCCESS("\n🎉 CampusConnect Seed Complete!"))
        self.stdout.write(self.style.NOTICE("Test login credentials:"))
        for cfg in student_configs:
            self.stdout.write(f"  • {cfg['username']} / {cfg['email']} | Password: indus1234")
