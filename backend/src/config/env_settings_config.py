import os

from dotenv import load_dotenv

load_dotenv()


class ConfigurationError(Exception):
    """Raised when required configuration is missing or invalid."""

    pass


def get_required_env(key: str) -> str:
    value = os.getenv(key)
    if value is None:
        raise ConfigurationError(f"{key} environment variable is not set")
    return value


def get_optional_env(key: str, default: str) -> str:
    return os.getenv(key, default)


class Settings:

    def __init__(self):
        self.DATABASE_URL: str = get_required_env("DATABASE_URL")
        self.SECRET_KEY: str = get_required_env("SECRET_KEY")
        self.ALGORITHM: str = get_optional_env("ALGORITHM", "HS256")
        self.ACCESS_TOKEN_EXPIRE_MINUTES: int = int(
            get_optional_env("ACCESS_TOKEN_EXPIRE_MINUTES", "60")
        )
        self.APP_ENV: str = get_optional_env("APP_ENV", "development")


# Create a single instance to be imported throughout the application
try:
    settings = Settings()
except ConfigurationError as e:
    # Re-raise with more context
    raise ConfigurationError(
        f"Failed to load configuration: {e}\n"
        "Please ensure all required environment variables are set in your .env file."
    ) from e
