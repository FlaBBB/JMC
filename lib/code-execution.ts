export const getDriverCode = (
  language: string,
  userCode: string,
  functionName: string,
  parameterTypes: string[]
): string => {
  // Normalize language
  const lang = language.toLowerCase();

  if (lang === "javascript") {
    return `${userCode}

const fs = require('fs');
const input = fs.readFileSync(0, 'utf-8');
try {
  const args = JSON.parse(\`[\${input}]\`);
  const result = ${functionName}(...args);
  console.log(JSON.stringify(result));
} catch (e) {
  console.error(e);
}
`;
  }

  if (lang === "python") {
    return `${userCode}

import sys, json

if __name__ == "__main__":
    try:
        input_str = sys.stdin.read()
        # Wrap input in brackets to make it a list of arguments
        args = json.loads(f"[{input_str}]")
        result = ${functionName}(*args)
        print(json.dumps(result))
    except Exception as e:
        print(e, file=sys.stderr)
`;
  }

  if (lang === "php") {
    return `${userCode}

$input = file_get_contents('php://stdin');
try {
    $args = json_decode("[$input]", true);
    $result = ${functionName}(...$args);
    echo json_encode($result);
} catch (Exception $e) {
    echo $e->getMessage();
}
`;
  }

  if (lang === "cpp" || lang === "c++") {
    return generateCppDriver(userCode, functionName, parameterTypes);
  }

  if (lang === "c") {
    return generateCDriver(userCode, functionName, parameterTypes);
  }

  return userCode;
};

function generateCppDriver(userCode: string, functionName: string, types: string[]): string {
  const parserCode = generateCppJsonParser();
  const executionCode = generateCppExecution(functionName, types);

  return `#include <iostream>
#include <vector>
#include <string>
#include <sstream>
#include <algorithm>
#include <cctype>

using namespace std;

${parserCode}

${userCode}

int main() {
    string input_line;
    getline(cin, input_line);

    JsonParser parser(input_line);
    Solution sol;

${executionCode}

    return 0;
}
`;
}

function generateCppJsonParser(): string {
  return `// Simple JSON parser for competitive programming inputs
class JsonParser {
private:
    string input;
    size_t pos;

public:
    JsonParser(const string& s) : input(s), pos(0) {}

    void skipWhitespace() {
        while (pos < input.length() && isspace(input[pos])) pos++;
    }

    void expect(char c) {
        skipWhitespace();
        if (pos >= input.length() || input[pos] != c) {
            throw runtime_error(string("Expected '") + c + "'");
        }
        pos++;
    }

    int parseInt() {
        skipWhitespace();
        bool negative = false;
        if (pos < input.length() && input[pos] == '-') {
            negative = true;
            pos++;
        }
        int value = 0;
        while (pos < input.length() && isdigit(input[pos])) {
            value = value * 10 + (input[pos] - '0');
            pos++;
        }
        return negative ? -value : value;
    }

    double parseDouble() {
        skipWhitespace();
        size_t start = pos;
        if (pos < input.length() && (input[pos] == '-' || input[pos] == '+')) pos++;
        while (pos < input.length() && (isdigit(input[pos]) || input[pos] == '.')) pos++;
        if (pos < input.length() && (input[pos] == 'e' || input[pos] == 'E')) {
            pos++;
            if (pos < input.length() && (input[pos] == '-' || input[pos] == '+')) pos++;
            while (pos < input.length() && isdigit(input[pos])) pos++;
        }
        return stod(input.substr(start, pos - start));
    }

    string parseString() {
        skipWhitespace();
        expect('"');
        string result;
        while (pos < input.length() && input[pos] != '"') {
            if (input[pos] == '\\\\' && pos + 1 < input.length()) {
                pos++;
                if (input[pos] == 'n') result += '\\n';
                else if (input[pos] == 't') result += '\\t';
                else if (input[pos] == 'r') result += '\\r';
                else if (input[pos] == '\\\\') result += '\\\\';
                else if (input[pos] == '"') result += '"';
                else result += input[pos];
                pos++;
            } else {
                result += input[pos++];
            }
        }
        expect('"');
        return result;
    }

    vector<int> parseIntArray() {
        vector<int> result;
        skipWhitespace();
        expect('[');
        skipWhitespace();

        if (pos < input.length() && input[pos] == ']') {
            pos++;
            return result;
        }

        while (true) {
            result.push_back(parseInt());
            skipWhitespace();

            if (pos < input.length() && input[pos] == ']') {
                pos++;
                break;
            }
            expect(',');
        }
        return result;
    }

    vector<double> parseDoubleArray() {
        vector<double> result;
        skipWhitespace();
        expect('[');
        skipWhitespace();

        if (pos < input.length() && input[pos] == ']') {
            pos++;
            return result;
        }

        while (true) {
            result.push_back(parseDouble());
            skipWhitespace();

            if (pos < input.length() && input[pos] == ']') {
                pos++;
                break;
            }
            expect(',');
        }
        return result;
    }

    vector<string> parseStringArray() {
        vector<string> result;
        skipWhitespace();
        expect('[');
        skipWhitespace();

        if (pos < input.length() && input[pos] == ']') {
            pos++;
            return result;
        }

        while (true) {
            result.push_back(parseString());
            skipWhitespace();

            if (pos < input.length() && input[pos] == ']') {
                pos++;
                break;
            }
            expect(',');
        }
        return result;
    }

    vector<char> parseCharArray() {
        vector<char> result;
        skipWhitespace();
        expect('[');
        skipWhitespace();

        if (pos < input.length() && input[pos] == ']') {
            pos++;
            return result;
        }

        while (true) {
            string s = parseString();
            if (!s.empty()) result.push_back(s[0]);
            skipWhitespace();

            if (pos < input.length() && input[pos] == ']') {
                pos++;
                break;
            }
            expect(',');
        }
        return result;
    }

    vector<vector<int>> parseInt2DArray() {
        vector<vector<int>> result;
        skipWhitespace();
        expect('[');
        skipWhitespace();

        if (pos < input.length() && input[pos] == ']') {
            pos++;
            return result;
        }

        while (true) {
            result.push_back(parseIntArray());
            skipWhitespace();

            if (pos < input.length() && input[pos] == ']') {
                pos++;
                break;
            }
            expect(',');
        }
        return result;
    }

    void skipValue() {
        skipWhitespace();
        if (pos < input.length() && input[pos] == '[') {
            int depth = 0;
            while (pos < input.length()) {
                if (input[pos] == '[') depth++;
                else if (input[pos] == ']') {
                    depth--;
                    if (depth == 0) {
                        pos++;
                        return;
                    }
                }
                pos++;
            }
        } else if (pos < input.length() && input[pos] == '"') {
            parseString();
        } else {
            while (pos < input.length() && input[pos] != ',' && input[pos] != ']') pos++;
        }
    }
};`;
}

function generateCppExecution(functionName: string, types: string[]): string {
  let code = '    try {\n';

  // Parse arguments
  const argNames: string[] = [];
  types.forEach((type, index) => {
    const argName = `arg${index}`;
    argNames.push(argName);

    if (index > 0) {
      code += '        parser.skipWhitespace();\n';
      code += '        parser.expect(\',\');\n';
    }

    if (type === 'integer' || type === 'int') {
      code += `        int ${argName} = parser.parseInt();\n`;
    } else if (type === 'integer[]' || type === 'int[]') {
      code += `        vector<int> ${argName} = parser.parseIntArray();\n`;
    } else if (type === 'double' || type === 'float') {
      code += `        double ${argName} = parser.parseDouble();\n`;
    } else if (type === 'double[]' || type === 'float[]') {
      code += `        vector<double> ${argName} = parser.parseDoubleArray();\n`;
    } else if (type === 'string') {
      code += `        string ${argName} = parser.parseString();\n`;
    } else if (type === 'string[]') {
      code += `        vector<string> ${argName} = parser.parseStringArray();\n`;
    } else if (type === 'char[]') {
      code += `        vector<char> ${argName} = parser.parseCharArray();\n`;
    } else if (type === 'integer[][]' || type === 'int[][]') {
      code += `        vector<vector<int>> ${argName} = parser.parseInt2DArray();\n`;
    } else {
      // Default: try to parse as int
      code += `        int ${argName} = parser.parseInt();\n`;
    }
  });

  // Call function and output result
  const argsStr = argNames.join(', ');
  code += `        \n`;
  code += `        auto result = sol.${functionName}(${argsStr});\n`;
  code += `        \n`;
  code += `        // Output result\n`;

  // Determine return type from first type (simplified assumption)
  // In a real system, you'd pass the return type explicitly
  code += `        cout << "[";\n`;
  code += `        for (size_t i = 0; i < result.size(); ++i) {\n`;
  code += `            cout << result[i];\n`;
  code += `            if (i < result.size() - 1) cout << ",";\n`;
  code += `        }\n`;
  code += `        cout << "]" << endl;\n`;
  code += `    } catch (const exception& e) {\n`;
  code += `        cerr << "Error: " << e.what() << endl;\n`;
  code += `        return 1;\n`;
  code += `    }\n`;

  return code;
}

function generateCDriver(userCode: string, functionName: string, types: string[]): string {
  return `#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>

${userCode}

// Simple JSON parser for C
typedef struct {
    const char* input;
    size_t pos;
    size_t len;
} Parser;

void skip_whitespace(Parser* p) {
    while (p->pos < p->len && isspace(p->input[p->pos])) p->pos++;
}

int parse_int(Parser* p) {
    skip_whitespace(p);
    int negative = 0;
    if (p->pos < p->len && p->input[p->pos] == '-') {
        negative = 1;
        p->pos++;
    }
    int value = 0;
    while (p->pos < p->len && isdigit(p->input[p->pos])) {
        value = value * 10 + (p->input[p->pos] - '0');
        p->pos++;
    }
    return negative ? -value : value;
}

double parse_double(Parser* p) {
    skip_whitespace(p);
    size_t start = p->pos;
    if (p->pos < p->len && (p->input[p->pos] == '-' || p->input[p->pos] == '+')) {
        p->pos++;
    }
    while (p->pos < p->len && (isdigit(p->input[p->pos]) || p->input[p->pos] == '.')) {
        p->pos++;
    }
    if (p->pos < p->len && (p->input[p->pos] == 'e' || p->input[p->pos] == 'E')) {
        p->pos++;
        if (p->pos < p->len && (p->input[p->pos] == '-' || p->input[p->pos] == '+')) {
            p->pos++;
        }
        while (p->pos < p->len && isdigit(p->input[p->pos])) {
            p->pos++;
        }
    }
    char temp[64];
    size_t len = p->pos - start;
    if (len >= sizeof(temp)) len = sizeof(temp) - 1;
    strncpy(temp, p->input + start, len);
    temp[len] = '\\0';
    return atof(temp);
}

int* parse_int_array(Parser* p, int* size) {
    skip_whitespace(p);
    if (p->pos >= p->len || p->input[p->pos] != '[') {
        *size = 0;
        return NULL;
    }
    p->pos++;

    int capacity = 10;
    int* arr = (int*)malloc(capacity * sizeof(int));
    if (!arr) {
        *size = 0;
        return NULL;
    }
    *size = 0;

    skip_whitespace(p);
    if (p->pos < p->len && p->input[p->pos] == ']') {
        p->pos++;
        return arr;
    }

    while (p->pos < p->len) {
        if (*size >= capacity) {
            capacity *= 2;
            int* new_arr = (int*)realloc(arr, capacity * sizeof(int));
            if (!new_arr) {
                free(arr);
                *size = 0;
                return NULL;
            }
            arr = new_arr;
        }
        arr[(*size)++] = parse_int(p);
        skip_whitespace(p);

        if (p->pos < p->len && p->input[p->pos] == ']') {
            p->pos++;
            break;
        }
        if (p->pos < p->len && p->input[p->pos] == ',') {
            p->pos++;
        }
    }
    return arr;
}

char* parse_string(Parser* p) {
    skip_whitespace(p);
    if (p->pos >= p->len || p->input[p->pos] != '"') return NULL;
    p->pos++;

    size_t start = p->pos;
    while (p->pos < p->len && p->input[p->pos] != '"') {
        if (p->input[p->pos] == '\\\\' && p->pos + 1 < p->len) {
            p->pos += 2;
        } else {
            p->pos++;
        }
    }

    size_t str_len = p->pos - start;
    char* str = (char*)malloc(str_len + 1);
    if (!str) return NULL;

    strncpy(str, p->input + start, str_len);
    str[str_len] = '\\0';

    if (p->pos < p->len) p->pos++; // skip closing quote
    return str;
}

char* parse_char_array(Parser* p, int* size) {
    skip_whitespace(p);
    if (p->pos >= p->len || p->input[p->pos] != '[') {
        *size = 0;
        return NULL;
    }
    p->pos++;

    int capacity = 100;
    char* arr = (char*)malloc(capacity);
    if (!arr) {
        *size = 0;
        return NULL;
    }
    *size = 0;

    skip_whitespace(p);
    if (p->pos < p->len && p->input[p->pos] == ']') {
        p->pos++;
        return arr;
    }

    while (p->pos < p->len) {
        char* s = parse_string(p);
        if (s && s[0]) {
            if (*size >= capacity) {
                capacity *= 2;
                char* new_arr = (char*)realloc(arr, capacity);
                if (!new_arr) {
                    free(arr);
                    free(s);
                    *size = 0;
                    return NULL;
                }
                arr = new_arr;
            }
            arr[(*size)++] = s[0];
        }
        if (s) free(s);
        skip_whitespace(p);

        if (p->pos < p->len && p->input[p->pos] == ']') {
            p->pos++;
            break;
        }
        if (p->pos < p->len && p->input[p->pos] == ',') {
            p->pos++;
        }
    }
    return arr;
}

int main() {
    char input_buffer[4096];
    if (!fgets(input_buffer, sizeof(input_buffer), stdin)) return 1;

    Parser parser;
    parser.input = input_buffer;
    parser.pos = 0;
    parser.len = strlen(input_buffer);

${generateCExecution(functionName, types)}

    return 0;
}
`;
}

function generateCExecution(functionName: string, types: string[]): string {
  let code = '';
  const varNames: string[] = [];
  const freeStatements: string[] = [];
  const argList: string[] = [];

  // Parse each argument dynamically
  types.forEach((type, index) => {
    const varName = `arg${index}`;

    if (index > 0) {
      code += `    skip_whitespace(&parser);\n`;
      code += `    if (parser.pos < parser.len && parser.input[parser.pos] == ',') parser.pos++;\n\n`;
    }

    if (type === 'integer' || type === 'int') {
      code += `    int ${varName} = parse_int(&parser);\n`;
      argList.push(varName);
    }
    else if (type === 'integer[]' || type === 'int[]') {
      code += `    int ${varName}_size = 0;\n`;
      code += `    int* ${varName} = parse_int_array(&parser, &${varName}_size);\n`;
      argList.push(varName);
      argList.push(`${varName}_size`);
      varNames.push(varName);
      freeStatements.push(`    if (${varName}) free(${varName});`);
    }
    else if (type === 'char[]' || type === 'string[]') {
      code += `    int ${varName}_size = 0;\n`;
      code += `    char* ${varName} = parse_char_array(&parser, &${varName}_size);\n`;
      argList.push(varName);
      argList.push(`${varName}_size`);
      varNames.push(varName);
      freeStatements.push(`    if (${varName}) free(${varName});`);
    }
    else if (type === 'string') {
      code += `    char* ${varName} = parse_string(&parser);\n`;
      argList.push(varName);
      varNames.push(varName);
      freeStatements.push(`    if (${varName}) free(${varName});`);
    }
    else if (type === 'double' || type === 'float') {
      code += `    double ${varName} = parse_double(&parser);\n`;
      argList.push(varName);
    }
    else {
      // Default: treat as int
      code += `    int ${varName} = parse_int(&parser);\n`;
      argList.push(varName);
    }
  });

  code += `\n`;

  // Determine return type and call function
  // Check if function modifies array in place (like reverseString)
  const hasInPlaceModification = types.some(t => t === 'char[]' && types.length === 1);

  if (hasInPlaceModification) {
    // In-place modification (void return, modifies array)
    code += `    ${functionName}(${argList.join(', ')});\n\n`;

    // Output the modified array
    const arrayVar = varNames[0];
    code += `    printf("[");\n`;
    code += `    for (int i = 0; i < ${arrayVar}_size; i++) {\n`;
    code += `        printf("\\"%c\\"%s", ${arrayVar}[i], i < ${arrayVar}_size - 1 ? "," : "");\n`;
    code += `    }\n`;
    code += `    printf("]\\n");\n`;
  } else {
    // Function returns a value (array or int)
    const hasArrayReturn = types.some(t => t.includes('[]'));

    if (hasArrayReturn) {
      // Returns an array
      code += `    int return_size = 0;\n`;
      argList.push('&return_size');
      code += `    int* result = ${functionName}(${argList.join(', ')});\n\n`;

      code += `    printf("[");\n`;
      code += `    for (int i = 0; i < return_size; i++) {\n`;
      code += `        printf("%d%s", result[i], i < return_size - 1 ? "," : "");\n`;
      code += `    }\n`;
      code += `    printf("]\\n");\n\n`;
      code += `    if (result) free(result);\n`;
    } else {
      // Returns a simple value (int, double, etc)
      code += `    int result = ${functionName}(${argList.join(', ')});\n`;
      code += `    printf("%d\\n", result);\n`;
    }
  }

  // Free allocated memory
  if (freeStatements.length > 0) {
    code += `\n`;
    code += freeStatements.join('\n') + '\n';
  }

  return code;
}
