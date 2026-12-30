import re


SECTION_ALIASES = {
    "professional summary": "summary",
    "career summary": "summary",
    "profile summary": "summary",
    "summary": "summary",
    "objective": "summary",
    "career objective": "summary",
    "about me": "summary",

    "skills": "skills",
    "technical skills": "skills",
    "core competencies": "skills",
    "technical competencies": "skills",
    "programming skills": "skills",
    "technologies": "skills",

    "experience": "experience",
    "work experience": "experience",
    "professional experience": "experience",
    "employment history": "experience",
    "internship": "experience",
    "internships": "experience",
    "internship experience": "experience",

    "education": "education",
    "academic background": "education",
    "educational qualifications": "education",
    "academic qualifications": "education",

    "projects": "projects",
    "academic projects": "projects",
    "personal projects": "projects",
    "technical projects": "projects",
    "project experience": "projects",

    "certifications": "certifications",
    "certificates": "certifications",
    "licenses and certifications": "certifications",
    "professional certifications": "certifications",
}

SECTION_NAMES = list(SECTION_ALIASES)


def normalize_section_name(section_name: str) -> str:
    name = section_name.lower().strip().rstrip(":").strip()

    return SECTION_ALIASES.get(name, name)


def extract_email(text: str) -> str | None:
    match = re.search(
        r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}",
        text,
    )

    return match.group(0) if match else None


def extract_phone(text: str) -> str | None:
    matches = re.finditer(
        r"(?:\+?\d[\d \t().-]{8,}\d)",
        text,
    )

    for match in matches:
        phone = match.group(0).strip()

        digits = re.sub(r"\D", "", phone)

        if 10 <= len(digits) <= 15:
            return phone

    return None


def extract_contact_information(header: str) -> dict:
    lines = [
        line.strip()
        for line in header.splitlines()
        if line.strip()
    ]

    email = extract_email(header)
    phone = extract_phone(header)

    name = None
    location = None

    if lines:
        first_line = lines[0]

        if (
            not extract_email(first_line)
            and not extract_phone(first_line)
        ):
            name = first_line

    for line in lines:
        if email and email in line:

            parts = [
                part.strip()
                for part in line.split("|")
            ]

            for part in parts:
                if not part:
                    continue

                if email in part:
                    continue

                if phone and phone in part:
                    continue

                if extract_phone(part):
                    continue

                if part == name:
                    continue

                if any(
                    value in part.lower()
                    for value in (
                        "https://",
                        "http://",
                        "linkedin",
                        "github",
                        "www.",
                    )
                ):
                    continue

                location = part
                break

            if location:
                break

    return {
        "name": name,
        "email": email,
        "phone": phone,
        "location": location,
    }


def parse_resume_text(text: str) -> dict:
    lines = [
        line.strip()
        for line in text.splitlines()
        if line.strip()
    ]

    sections = {
        "header": [],
        "summary": [],
        "skills": [],
        "experience": [],
        "education": [],
        "projects": [],
        "certifications": [],
    }

    current_section = "header"

    for line in lines:

        normalized = (
            line.lower()
            .strip()
            .rstrip(":")
            .strip()
        )

        if normalized in SECTION_ALIASES:

            current_section = normalize_section_name(
                normalized
            )

            continue

        sections[current_section].append(line)

    header = "\n".join(sections["header"])

    contact = extract_contact_information(header)

    return {
        "header": header,
        "name": contact["name"],
        "email": contact["email"],
        "phone": contact["phone"],
        "location": contact["location"],

        "summary": "\n".join(sections["summary"]),
        "skills": "\n".join(sections["skills"]),
        "experience": "\n".join(sections["experience"]),
        "education": "\n".join(sections["education"]),
        "projects": "\n".join(sections["projects"]),

        "certifications": "\n".join(
            sections["certifications"]
        ),
    }