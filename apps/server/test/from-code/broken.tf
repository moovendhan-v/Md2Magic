resource "aws_s3_bucket" "a" {
  bucket = "a"
}
resource "aws_sqs_queue" "b" {
  name = "<CANARY_BROKEN>
}
