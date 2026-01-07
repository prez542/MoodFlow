"""
TOON (Token-Oriented Object Notation) Serializer

A compact, human-readable data serialization format designed 
specifically to optimize data exchange with Large Language Models (LLMs).
"""
import re
from typing import Any, Dict, List, Union


class TOONEncoder:
    """Encode Python objects to TOON format."""
    
    @staticmethod
    def encode(obj: Dict[str, Any], block_name: str = "data") -> str:
        """
        Encode a dictionary to TOON format.
        
        Example output:
        @emotion{
          primary: "happy"
          intensity: 0.8
          tags: ["joyful", "excited"]
        }
        """
        lines = [f"@{block_name}{{"]
        lines.extend(TOONEncoder._encode_dict_content(obj, indent=2))
        lines.append("}")
        return "\n".join(lines)
    
    @staticmethod
    def _encode_dict_content(obj: Dict[str, Any], indent: int = 0) -> List[str]:
        """Encode dictionary contents with proper indentation."""
        lines = []
        prefix = " " * indent
        
        for key, value in obj.items():
            encoded_value = TOONEncoder._encode_value(value, indent)
            lines.append(f"{prefix}{key}: {encoded_value}")
        
        return lines
    
    @staticmethod
    def _encode_value(value: Any, indent: int = 0) -> str:
        """Encode a single value to TOON format."""
        if value is None:
            return "null"
        elif isinstance(value, bool):
            return "true" if value else "false"
        elif isinstance(value, (int, float)):
            return str(value)
        elif isinstance(value, str):
            return f'"{value}"'
        elif isinstance(value, list):
            if not value:
                return "[]"
            if all(isinstance(item, (str, int, float, bool)) for item in value):
                # Simple list on one line
                items = [TOONEncoder._encode_value(item) for item in value]
                return f"[{', '.join(items)}]"
            else:
                # Complex list with nested objects
                lines = ["["]
                for item in value:
                    lines.append(" " * (indent + 2) + TOONEncoder._encode_value(item, indent + 2))
                lines.append(" " * indent + "]")
                return "\n".join(lines)
        elif isinstance(value, dict):
            if not value:
                return "{}"
            lines = ["{"]
            lines.extend(TOONEncoder._encode_dict_content(value, indent + 2))
            lines.append(" " * indent + "}")
            return "\n".join(lines)
        else:
            return f'"{str(value)}"'
    
    @staticmethod
    def encode_multi(blocks: Dict[str, Dict[str, Any]]) -> str:
        """Encode multiple named blocks to TOON format."""
        result = []
        for block_name, obj in blocks.items():
            result.append(TOONEncoder.encode(obj, block_name))
        return "\n".join(result)


class TOONDecoder:
    """Decode TOON format to Python objects."""
    
    @staticmethod
    def decode(toon_str: str) -> Dict[str, Any]:
        """
        Decode a TOON string to dictionary.
        Returns a dict with block names as keys.
        """
        blocks = {}
        
        # Find all @blockname{...} patterns
        pattern = r'@(\w+)\s*\{([^}]*(?:\{[^}]*\}[^}]*)*)\}'
        matches = re.finditer(pattern, toon_str, re.DOTALL)
        
        for match in matches:
            block_name = match.group(1)
            content = match.group(2)
            blocks[block_name] = TOONDecoder._parse_content(content)
        
        return blocks
    
    @staticmethod
    def _parse_content(content: str) -> Dict[str, Any]:
        """Parse the content inside a TOON block."""
        result = {}
        
        # Match key: value pairs
        lines = content.strip().split('\n')
        
        for line in lines:
            line = line.strip()
            if not line or ':' not in line:
                continue
            
            # Split on first colon
            key, value = line.split(':', 1)
            key = key.strip()
            value = value.strip()
            
            result[key] = TOONDecoder._parse_value(value)
        
        return result
    
    @staticmethod
    def _parse_value(value: str) -> Any:
        """Parse a single TOON value."""
        value = value.strip()
        
        if value == "null":
            return None
        elif value == "true":
            return True
        elif value == "false":
            return False
        elif value.startswith('"') and value.endswith('"'):
            return value[1:-1]
        elif value.startswith('[') and value.endswith(']'):
            # Parse array
            inner = value[1:-1].strip()
            if not inner:
                return []
            # Simple parsing for flat arrays
            items = []
            for item in inner.split(','):
                items.append(TOONDecoder._parse_value(item.strip()))
            return items
        elif value.startswith('{') and value.endswith('}'):
            # Parse nested object
            return TOONDecoder._parse_content(value[1:-1])
        else:
            # Try numeric
            try:
                if '.' in value:
                    return float(value)
                return int(value)
            except ValueError:
                return value


def to_toon(obj: Dict[str, Any], block_name: str = "data") -> str:
    """Convenience function to encode to TOON."""
    return TOONEncoder.encode(obj, block_name)


def from_toon(toon_str: str) -> Dict[str, Any]:
    """Convenience function to decode from TOON."""
    return TOONDecoder.decode(toon_str)


def toon_prompt(emotion_input: str, mood: str = None) -> str:
    """Create a TOON-formatted prompt for the Gemini emotion agent."""
    input_data = {
        "text": emotion_input,
        "mood_selected": mood or "none",
        "analyze": True
    }
    
    return f"""Analyze the user's emotional state and recommend appropriate media.

INPUT:
{to_toon(input_data, "input")}

Respond in TOON format with these blocks:
@emotion{{
  primary: "detected_emotion"
  intensity: 0.0-1.0
  secondary: ["other", "emotions"]
  context: "situation_context"
}}
@recommend{{
  media_types: ["video", "music", "podcast"]
  mood_keywords: ["keyword1", "keyword2"]
  energy_level: "low|medium|high"
  genres: ["genre1", "genre2"]
}}"""

