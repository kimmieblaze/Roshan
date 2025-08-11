import os

# Common unwanted directories
EXCLUDED_DIRS = {'venv', 'node_modules', '__pycache__', '.git', 'site-packages', '.next', '.cache'}

# Only include text-based editable file types
ALLOWED_EXTENSIONS = {
    '.py', '.js', '.ts', '.jsx', '.tsx',
    '.html', '.css', '.scss', '.md', '.txt',
    '.json', '.yml', '.yaml', '.env'
}

def is_text_file(filepath):
    try:
        with open(filepath, 'rb') as f:
            chunk = f.read(1024)
            return b'\x00' not in chunk
    except:
        return False

def should_skip_dir(dirpath):
    return any(part in EXCLUDED_DIRS for part in dirpath.split(os.sep))

def search_files(directory, search_term):
    matches = []
    for root, _, files in os.walk(directory):
        if should_skip_dir(root):
            continue
        for file in files:
            _, ext = os.path.splitext(file)
            if ext.lower() not in ALLOWED_EXTENSIONS:
                continue
            filepath = os.path.join(root, file)
            if not is_text_file(filepath):
                continue
            try:
                with open(filepath, 'r', encoding='utf-8') as f:
                    for i, line in enumerate(f, 1):
                        if search_term in line:
                            matches.append((filepath, i, line.strip()))
            except:
                continue
    return matches

def replace_in_file(filepath, search_term, replace_term, line_numbers=None):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            lines = f.readlines()
        with open(filepath, 'w', encoding='utf-8') as f:
            for i, line in enumerate(lines, 1):
                if line_numbers is None or i in line_numbers:
                    line = line.replace(search_term, replace_term)
                f.write(line)
    except Exception as e:
        print(f"❌ Error modifying {filepath}: {e}")

if __name__ == "__main__":
    search_path = input("Enter the directory to search in: ").strip()
    text_to_search = input("Enter the text to search for: ").strip()

    if not os.path.exists(search_path):
        print("❌ Directory does not exist.")
        exit()

    print(f"\n🔍 Searching for '{text_to_search}' in '{search_path}'...\n")
    results = search_files(search_path, text_to_search)

    if not results:
        print("❌ No matches found.")
        exit()

    for idx, (path, lineno, line) in enumerate(results, 1):
        print(f"[{idx}] {path} (Line {lineno}): {line}")

    if input("\nDo you want to replace found text? (yes/no): ").strip().lower() != 'yes':
        exit()

    replace_text = input("Enter the new text to replace with: ").strip()
    mode = input("Replace [a]ll or [s]elect specific lines? (a/s): ").strip().lower()

    if mode == 'a':
        files_modified = set()
        for filepath, _, _ in results:
            if filepath not in files_modified:
                replace_in_file(filepath, text_to_search, replace_text)
                files_modified.add(filepath)
        print("✅ All matches replaced.")
    elif mode == 's':
        try:
            selected = input("Enter the match numbers to replace (comma-separated): ").strip()
            indices = [int(i.strip()) for i in selected.split(',')]
            file_line_map = {}
            for idx in indices:
                filepath, lineno, _ = results[idx - 1]
                file_line_map.setdefault(filepath, []).append(lineno)
            for file, lines in file_line_map.items():
                replace_in_file(file, text_to_search, replace_text, line_numbers=lines)
            print("✅ Selected matches replaced.")
        except Exception as e:
            print(f"❌ Invalid input: {e}")
    else:
        print("❌ Invalid option.")
